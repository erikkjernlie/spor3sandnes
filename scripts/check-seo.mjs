// Verify the published files directly. No browser, client JavaScript or network.
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const languages = ["nb", "en"];
const entities = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: " ",
};
const decode = (s) =>
  s.replace(
    /&(amp|quot|apos|lt|gt|nbsp|#\d+|#x[\da-f]+);/gi,
    (_, name) =>
      entities[name.toLowerCase()] ??
      String.fromCodePoint(Number(name.slice(1).replace(/^x/i, "0x"))),
  );
const normalize = (s) => s.replace(/\s+/g, " ").trim();

// Only the balanced HTML emitted by React/Vite and the generated XML are needed.
// Collect elements by token, independent of attribute order, case or whitespace.
function elements(source) {
  const result = [],
    stack = [];
  const tokens = /<!--[\s\S]*?-->|<(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+/g;
  const attributes =
    /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const [token] of source.matchAll(tokens)) {
    if (token.startsWith("<!") || token.startsWith("<?")) continue;
    if (!token.startsWith("<")) {
      if (stack.length) stack.at(-1).text += token;
      continue;
    }
    if (token.startsWith("</")) {
      const node = stack.pop();
      assert.equal(
        node?.tag,
        token.slice(2, -1).trim().toLowerCase(),
        "Unbalanced markup near " + token,
      );
      if (stack.length && node.tag !== "script") stack.at(-1).text += node.text;
      node.end = result.length;
      if (node.tag !== "script") node.text = normalize(decode(node.text));
      continue;
    }
    const [name, ...pairs] = token.slice(1).matchAll(attributes);
    const tag = name[1].toLowerCase();
    const attrs = Object.fromEntries(
      pairs.map(([, k, a, b, c]) => [
        k.toLowerCase(),
        decode(a ?? b ?? c ?? ""),
      ]),
    );
    const node = {
      tag,
      attrs,
      text: "",
      index: result.length,
      end: result.length + 1,
    };
    result.push(node);
    if (
      !token.endsWith("/>") &&
      !/^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(
        tag,
      )
    )
      stack.push(node);
  }
  assert.equal(stack.length, 0, "Unclosed tag " + stack.at(-1)?.tag);
  return result;
}

const inside = (nodes, parent) => nodes.slice(parent.index + 1, parent.end);
const withClass = (nodes, name) =>
  nodes.filter(({ attrs }) => attrs.class?.split(/\s+/).includes(name));
function one(nodes, tag, attrs = {}) {
  const matches = nodes.filter(
    (n) =>
      n.tag === tag &&
      Object.entries(attrs).every(([k, v]) => n.attrs[k] === v),
  );
  assert.equal(
    matches.length,
    1,
    "Expected one " + tag + " " + JSON.stringify(attrs),
  );
  return matches[0];
}

function checkContent(page) {
  const { nodes, lang, url } = page;
  const main = inside(nodes, one(nodes, "main"));
  assert(one(main, "h1").text, "Missing static heading");
  const data = JSON.parse(
    one(nodes, "script", { type: "application/ld+json" }).text,
  );
  assert([data["@type"]].flat().includes("Restaurant"), "Missing Restaurant");
  assert.equal(data.subjectOf.url, url);
  assert.equal(data.subjectOf.inLanguage, lang);
  assert(data.subjectOf.name, "Missing localized page name");
  assert.equal(
    data.subjectOf.about["@id"],
    data["@id"],
    "Wrong restaurant reference",
  );
  const trail = data.subjectOf.breadcrumb?.itemListElement;
  if (trail) {
    const links = inside(nodes, one(withClass(main, "kicker"), "nav")).filter(
      (n) => n.tag === "a",
    );
    assert.deepEqual(
      trail.map((crumb) => crumb.item),
      [...links.map((link) => new URL(link.attrs.href, url).href), url],
      "Breadcrumbs disagree with page links",
    );
  }
  const questions = (data.subjectOf.hasPart ?? []).filter(
    (q) => q["@type"] === "Question",
  );
  assert.equal(
    new Set(questions.map((q) => q["@id"])).size,
    questions.length,
    "Duplicate question ID",
  );
  const answers = withClass(main, "answers")
    .flatMap((n) => inside(nodes, n))
    .filter((n) => n.tag === "details");
  assert.equal(
    questions.length,
    answers.length,
    "Question count differs from HTML",
  );
  for (const q of questions) {
    assert.equal(q.inLanguage, lang, "Wrong language for question");
    const anchor = new URL(q["@id"]);
    assert.equal(anchor.origin + anchor.pathname, url);
    const content = inside(
      nodes,
      one(answers, "details", { id: anchor.hash.slice(1) }),
    );
    assert.equal(one(content, "summary").text, normalize(q.name));
    assert.equal(one(content, "p").text, normalize(q.acceptedAnswer.text));
  }
  const dishes = withClass(main, "food-menu__dish");
  const story = withClass(main, "story").flatMap((s) => inside(nodes, s));
  const featured = data.subjectOf.mainEntity ?? [];
  const cards = withClass(story, "item");
  assert.equal(featured.length, cards.length, "Featured dish count differs");
  for (const [i, item] of featured.entries()) {
    const card = inside(nodes, cards[i]);
    assert.equal(one(card, "h3").text, normalize(item.name));
    assert.equal(one(card, "p").text, normalize(item.description));
    const expected = [item.offers]
      .flat()
      .map((offer) =>
        [offer.name, offer.price, "kr"].filter(Boolean).join(" "),
      );
    assert.equal(
      one(card, "strong").text.replaceAll(" · ", " "),
      expected.join(" / "),
    );
  }
  const menu = data.hasMenu;
  const items = menu?.hasMenuSection?.flatMap((s) => s.hasMenuItem) ?? [];
  assert.equal(
    items.length,
    dishes.length,
    "Menu item count differs from HTML",
  );
  if (items.length) {
    assert.equal(menu.url, url);
    assert.equal(menu.inLanguage, lang);
    for (const section of menu.hasMenuSection) {
      const id = new URL(section.url).hash.slice(1);
      assert.equal(section["@id"], url + "#" + id);
      const block = inside(nodes, one(main, "section", { id }));
      assert.equal(one(block, "h2").text, normalize(section.name));
      assert.deepEqual(
        withClass(block, "food-menu__dish").map((d) => url + "#" + d.attrs.id),
        section.hasMenuItem.map((d) => d.url),
        "Dishes in wrong menu section",
      );
    }
  }
  const prices = items.map((item, i) => {
    assert.equal(
      item.url,
      url + "#" + dishes[i].attrs.id,
      "Wrong menu item link",
    );
    assert.equal(item["@id"], item.url, "Missing stable dish ID");
    const content = inside(nodes, dishes[i]);
    assert.equal(one(content, "h3").text, normalize(item.name));
    const offers = [item.offers].flat();
    for (const offer of offers) assert.equal(offer.priceCurrency, "NOK");
    const price = offers.map((offer) => offer.price).join(" / ") + " kr";
    assert.equal(
      withClass(content, "food-menu__price")[0]?.text,
      price,
      item.name,
    );
    return price;
  });
  return {
    prices,
    items,
    featured,
    questions: answers.map((a) => a.attrs.id).sort(),
    menu: menu.url ?? menu,
  };
}

export async function checkSeo(outDir = "dist") {
  const read = (path) => readFile(join(outDir, path), "utf8");
  const entries = await readdir(outDir, {
    recursive: true,
    withFileTypes: true,
  });
  const files = new Set(
    entries
      .filter((entry) => entry.isFile())
      .map((entry) =>
        relative(outDir, join(entry.parentPath ?? entry.path, entry.name))
          .split(sep)
          .join("/"),
      ),
  );
  const robots = await read("robots.txt");
  const declaration = robots.match(/^Sitemap:\s*(\S+)/im);
  assert(declaration, "Missing sitemap declaration in robots.txt");
  const sitemap = new URL(declaration[1]);
  assert.equal(sitemap.protocol, "https:");
  // A rule for a specific bot is not a site-wide crawl restriction.
  let wildcard = false;
  for (const line of robots.split(/\r?\n/)) {
    const rule = line.split("#")[0].trim();
    if (/^user-agent:/i.test(rule)) wildcard = /^user-agent:\s*\*$/i.test(rule);
    if (wildcard)
      assert(
        !/^disallow:\s*\/$/i.test(rule),
        "robots.txt blocks the whole site",
      );
  }
  const urls = elements(await read(sitemap.pathname.slice(1)))
    .filter((n) => n.tag === "loc")
    .map((n) => n.text);
  assert(urls.length, "Empty sitemap");
  const pages = new Map();
  for (const file of files) {
    if (!file.endsWith(".html")) continue;
    const path = "/" + file.slice(0, -5).replace(/(^|\/)index$/, "$1");
    const url = new URL(path, sitemap).href;
    const nodes = elements(await read(file));
    const lang = one(nodes, "html").attrs.lang;
    const noindex = nodes.some(
      (n) =>
        n.tag === "meta" &&
        n.attrs.name === "robots" &&
        /\bnoindex\b/i.test(n.attrs.content),
    );
    const ids = nodes.flatMap((n) => (n.attrs.id ? [n.attrs.id] : []));
    assert.equal(new Set(ids).size, ids.length, path + " duplicate id");
    const links = nodes.filter(
      (n) => n.tag === "a" && n.attrs.href !== undefined,
    );
    pages.set(url, { url, lang, nodes, noindex, ids, links });
  }
  const indexable = [...pages.values()].filter((p) => !p.noindex);
  assert.deepEqual(
    urls.sort(),
    indexable.map((p) => p.url).sort(),
    "Sitemap must contain each indexable URL exactly once",
  );
  const titles = new Set(),
    descriptions = new Set();
  for (const page of pages.values()) {
    const { url, nodes, lang, noindex, links } = page;
    try {
      const title = one(nodes, "title").text;
      assert(title && !titles.has(title), "Missing or duplicate title");
      titles.add(title);
      for (const { attrs } of links) {
        const to = new URL(attrs.href, url);
        if (to.origin !== sitemap.origin || to.pathname.startsWith("/api/"))
          continue;
        if (files.has(to.pathname.slice(1)) && !to.pathname.endsWith(".html"))
          continue;
        const target = pages.get(to.origin + to.pathname);
        assert(target, "Unresolved internal link " + attrs.href);
        if (to.hash)
          assert(
            target.ids.includes(decodeURIComponent(to.hash.slice(1))),
            "Missing anchor " + attrs.href,
          );
        assert.equal(
          target.lang,
          attrs.hreflang ?? lang,
          "Unexpected language for " + attrs.href,
        );
      }
      const switches = links.filter((a) => a.attrs.hreflang);
      // Redirects, the 404 and administrative pages have no language switch.
      if (
        noindex &&
        !switches.length &&
        !nodes.some((n) => n.attrs.type === "application/ld+json")
      )
        continue;
      assert(languages.includes(lang), "Invalid language");
      const other = languages.find((code) => code !== lang);
      assert(switches.length, "Missing language switch");
      const translated = new URL(switches[0].attrs.href, url).href;
      const pair = pages.get(translated);
      assert.equal(pair?.lang, other, "Missing translation");
      assert.equal(
        pair.noindex,
        noindex,
        "Inconsistent indexing for translation",
      );
      assert(
        switches.every((a) => new URL(a.attrs.href, url).href === translated),
        "Inconsistent language switches",
      );
      assert(
        pair.links.some(
          (a) =>
            a.attrs.hreflang === lang &&
            new URL(a.attrs.href, translated).href === url,
        ),
        "Missing return switch",
      );
      if (!noindex) {
        const description = one(nodes, "meta", {
          name: "description",
        }).attrs.content?.trim();
        assert(
          description && !descriptions.has(description),
          "Missing or duplicate description",
        );
        descriptions.add(description);
        assert.equal(
          one(nodes, "link", { rel: "canonical" }).attrs.href,
          url,
          "Wrong canonical",
        );
        for (const code of languages)
          assert.equal(
            one(nodes, "link", { rel: "alternate", hreflang: code }).attrs.href,
            code === lang ? url : translated,
            "Wrong hreflang " + code,
          );
      }
      page.content = checkContent(page);
      if (pair.content) {
        assert.deepEqual(
          page.content.prices,
          pair.content.prices,
          "Translated prices differ",
        );
        assert.deepEqual(
          page.content.questions,
          pair.content.questions,
          "Translated question IDs differ",
        );
      }
    } catch (e) {
      throw new Error(url + " — " + e.message, { cause: e });
    }
  }
  const localized = [...pages.values()].filter((p) => p.content);
  for (const p of localized) {
    const menu = pages.get(p.content.menu);
    assert(
      menu?.content?.prices.length && menu.lang === p.lang,
      p.url + " missing localized menu",
    );
    for (const dish of p.content.featured)
      assert.deepEqual(
        dish,
        menu.content.items.find((item) => item["@id"] === dish["@id"]),
        p.url + " disagrees with the menu for " + dish.name,
      );
  }
  console.log(
    `SEO checks passed for ${localized.length} localized pages, ${urls.length} sitemap URLs.`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
)
  await checkSeo(process.argv[2]);
