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
    reload() {
      reloads++;
    },
  };
  const window = new EventTarget();
  const document = Object.assign(new EventTarget(), {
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
      return "";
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
  };
}

test("No tag before consent, after refusal, on admin or on preview hosts", () => {
  const b = browser();
  assert.deepEqual(b.scripts, []);
  b.stats.saveChoice(false);
  assert.deepEqual(b.scripts, []);
  for (const page of [
    browser("/admin"),
    browser("/", "https://preview.example.org"),
  ]) {
    page.stats.saveChoice(true);
    assert.deepEqual(page.scripts, []);
  }
});

test("Only analytics is granted, once per document, with a clean menu URL", () => {
  const b = browser();
  b.stats.saveChoice(true);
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
  b.stats.saveChoice(true);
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
