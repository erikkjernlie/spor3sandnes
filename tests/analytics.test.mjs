import test from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { build } from "vite";

// Exercise the production guard and real gtag command queue without requests.
const [{ output }] = await build({
  configFile: false,
  logLevel: "silent",
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    write: false,
    rollupOptions: { external: ["react-router-dom"] },
    lib: { entry: "src/analytics.ts", name: "stats", formats: ["iife"] },
  },
});
const site = "https://www.spor3sandnes.no";
function browser(path = "/en/menu", origin = site) {
  const scripts = [],
    store = new Map(),
    cookies = [];
  let reloads = 0;
  const location = {
    origin,
    pathname: path,
    search:
      "?gclid=google-id_12&gbraid=braid-1&wbraid=invalid%40email&email=private",
    reload() {
      reloads++;
    },
  };
  const window = new EventTarget();
  let clickHandler;
  class Element {
    constructor(href, inquiry) {
      this.href = href;
      this.inquiry = inquiry;
    }
    closest(selector) {
      return selector === "a" ? this : null;
    }
    getAttribute(name) {
      return name === "href" ? this.href : null;
    }
    hasAttribute(name) {
      return name === "data-inquiry" && this.inquiry;
    }
  }
  const document = Object.assign(new EventTarget(), {
    addEventListener(name, handler, options) {
      if (name === "click") clickHandler = handler;
      else
        EventTarget.prototype.addEventListener.call(
          this,
          name,
          handler,
          options,
        );
    },
    removeEventListener(name, handler, options) {
      if (name === "click" && handler === clickHandler)
        clickHandler = undefined;
      else
        EventTarget.prototype.removeEventListener.call(
          this,
          name,
          handler,
          options,
        );
    },
    head: {
      appendChild(script) {
        scripts.push(script.src);
      },
    },
    referrer: "https://example.org/?private=discard",
    createElement() {
      return {};
    },
  });
  Object.defineProperty(document, "cookie", {
    get() {
      return "_gcl_aw=test; unrelated=keep";
    },
    set(value) {
      cookies.push(value);
    },
  });
  const localStorage = {
    getItem: (k) => store.get(k),
    setItem: (k, v) => store.set(k, v),
  };
  const stats = runInNewContext(output[0].code + "\nstats", {
    document,
    location,
    window,
    localStorage,
    URL,
    Element,
  });
  stats.watchConsent(() => {});
  return {
    stats,
    store,
    window,
    document,
    cookies,
    scripts,
    reloads: () => reloads,
    click: (href, inquiry = false) =>
      clickHandler?.({ target: new Element(href, inquiry) }),
  };
}

test("No tag before consent, after refusal, on admin or on preview hosts", () => {
  const b = browser();
  assert.deepEqual(b.scripts, []);
  b.stats.saveChoice("deny");
  assert.deepEqual(b.scripts, []);
  for (const page of [
    browser("/admin"),
    browser("/", "https://preview.example.org"),
  ]) {
    page.stats.saveChoice("allow");
    assert.deepEqual(page.scripts, []);
  }
});

test("Only analytics is granted, once per document, with a clean menu URL", () => {
  const b = browser();
  b.stats.saveChoice("allow");
  b.window.dispatchEvent(new Event("pageshow"));
  assert.deepEqual(b.scripts, [
    "https://www.googletagmanager.com/gtag/js?id=G-LHJ8CCZ0R9",
  ]);
  const calls = Array.from(b.window.dataLayer, (c) => Array.from(c));
  assert.equal(calls[0][2].analytics_storage, "denied");
  assert.deepEqual(
    { ...calls[1][2] },
    {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    },
  );
  const configs = calls.filter((c) => c[0] === "config");
  assert.equal(configs.length, 1);
  assert.equal(configs[0][2].page_location, site + "/en/menu");
  assert.equal(configs[0][2].page_referrer, "https://example.org");
  assert.equal(calls.filter((c) => c[1] === "view_menu").length, 1);
});

test("Expired consent stops analytics on return and removes both cookies", () => {
  const b = browser("/");
  b.stats.saveChoice("allow");
  const key = Array.from(b.store.keys())[0];
  b.store.set(
    key,
    JSON.stringify({ choice: "allow", expires: Date.now() - 1 }),
  );
  b.window.dispatchEvent(new Event("pageshow"));
  assert.equal(b.stats.readChoice(), null);
  assert.equal(b.window["ga-disable-G-LHJ8CCZ0R9"], true);
  assert(b.cookies.some((c) => c.startsWith("_ga=; Max-Age=0")));
  assert(b.cookies.some((c) => c.startsWith("_ga_LHJ8CCZ0R9=; Max-Age=0")));
  assert.equal(b.reloads(), 1);
});

test("Ad measurement requires separate permission and strips unrelated or invalid parameters", () => {
  const b = browser("/biff");
  b.stats.saveChoice("measure");
  const calls = Array.from(b.window.dataLayer, (c) => Array.from(c));
  assert.deepEqual(
    { ...calls[1][2] },
    {
      analytics_storage: "granted",
      ad_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "denied",
    },
  );
  const config = calls.find((c) => c[0] === "config")[2];
  assert.equal(
    config.page_location,
    site + "/biff?gclid=google-id_12&gbraid=braid-1",
  );
  assert.equal(config.allow_ad_personalization_signals, false);
  b.stats.saveChoice("allow");
  assert.equal(b.reloads(), 1);
  assert.equal(b.stats.readChoice(), "allow");
  assert.equal(b.window["ga-disable-G-LHJ8CCZ0R9"], true);
});

test("Invalid consent and old statistics choices never opt into ad measurement", () => {
  const b = browser("/");
  b.store.set(
    "spor3:statistics:v1",
    JSON.stringify({ choice: "invalid", expires: Date.now() + 30000 }),
  );
  b.window.dispatchEvent(new Event("pageshow"));
  assert.equal(b.scripts.length, 0);
  b.store.set(
    "spor3:statistics:v1",
    JSON.stringify({ choice: "allow", expires: Date.now() + 30000 }),
  );
  b.window.dispatchEvent(new Event("pageshow"));
  assert.equal(b.window.dataLayer[1][2].ad_user_data, "denied");
  assert.equal(b.window.dataLayer[3][2].page_location, site + "/");
});

test("Cross-domain links keep the booking event without forwarding the linker or matching other pages", () => {
  const b = browser("/");
  b.stats.saveChoice("allow");
  b.click("https://spor-3.resos.com/booking?_gl=test-linker");
  b.click("https://spor-3.resos.com/booking-other");
  b.click("https://other.resos.com/booking");
  const events = Array.from(b.window.dataLayer, (c) => Array.from(c)).filter(
    (c) => c[0] === "event",
  );
  assert.equal(events.length, 1);
  assert.equal(events[0][1], "booking_click");
  assert.equal(JSON.stringify(events[0][2]), '{"send_to":"G-LHJ8CCZ0R9"}');
});

test("The three imported actions fire only for real destination links and never include contact details", () => {
  const b = browser("/burger");
  const booking = "https://spor-3.resos.com/booking";
  b.click(booking);
  assert.equal(b.window.dataLayer, undefined);
  b.stats.saveChoice("measure");
  b.click("#booking-options");
  b.click(booking);
  b.click("tel:+4751536900");
  b.click("mailto:sanne.jakob@gmail.com?body=private", true);
  b.stats.saveChoice("deny");
  b.click(booking);
  const events = Array.from(b.window.dataLayer, (c) => Array.from(c)).filter(
    (c) => c[0] === "event",
  );
  assert.deepEqual(
    events.map((c) => c[1]),
    ["booking_click", "phone_click", "group_inquiry_click"],
  );
  assert(
    events.every((c) => JSON.stringify(c[2]) === '{"send_to":"G-LHJ8CCZ0R9"}'),
  );
  assert(b.cookies.some((c) => c.startsWith("_gcl_aw=; Max-Age=0")));
  assert(!b.cookies.some((c) => c.startsWith("unrelated=")));
});
