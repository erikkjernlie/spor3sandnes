import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { admin, publicNotices } from "../server/http.js";
import { authConfig, createAdminAuth, login } from "../server/auth.js";
import { parseNotices, emptyNotices } from "../src/data/notices.js";

const password = randomBytes(20).toString("hex");
const env = { ADMIN_AUTH: await createAdminAuth(password) };
const banner = {
  start: "2027-05-16",
  end: "2027-05-17",
  nb: "Hei",
  en: "Hi",
  link: "hours",
};
const row = {
  date: "2027-05-17",
  open: "14:00",
  close: "00:30",
  kitchen: "15:00",
  kitchenClose: "22:00",
};
const data = { banners: [banner], exceptions: [row] };

test("Signerte økter gjelder i åtte timer eller 90 dager og avvises etter nøkkelbytte", async () => {
  const auth = authConfig(env);
  const now = Date.now();
  const short = auth.cookie(false, now);
  const full = auth.cookie(true, now);
  assert.match(
    full,
    /^__Host-spor3=.*; Path=\/; HttpOnly; SameSite=Strict; Secure; Max-Age=7776000$/,
  );
  assert.doesNotMatch(short, /Max-Age/);
  assert(auth.authorized(short, now));
  assert(!auth.authorized(short, now + 8 * 3600000));
  assert(auth.authorized(full, now + 89 * 86400000));
  assert(!auth.authorized(full, now + 90 * 86400000));
  assert(!auth.authorized(full.replace(/=\d+\./, "=9999999999."), now));
  const replacement = authConfig({
    ADMIN_AUTH: await createAdminAuth(password),
  });
  assert(!replacement.authorized(full, now));
  assert(await replacement.verify(password));
});

test("Eksisterende oppsett virker til ADMIN_AUTH er satt. Ugyldig verdi låser panelet", () => {
  const [salt, hash, secret] = env.ADMIN_AUTH.split(":");
  const old = {
    ADMIN_PASSWORD_HASH: salt + ":" + hash,
    ADMIN_SESSION_SECRET: secret,
  };
  assert(authConfig(old).authorized(authConfig(env).cookie(true)));
  for (const value of ["", "invalid", env.ADMIN_AUTH + ":extra"]) {
    assert.equal(authConfig({ ...old, ADMIN_AUTH: value }), null);
  }
});

test("Feil passord avvises og gjentatte forsøk per adresse begrenses", async () => {
  const auth = authConfig(env);
  assert.equal(await login(auth, "test", "feil"), 401);
  for (let n = 0; n < 4; n++) assert.equal(await login(auth, "test", ""), 401);
  assert.equal(await login(auth, "test", password), 429);
});

test("Kun innlogget redaktør på eget domene kan lagre gyldig innhold", async () => {
  let snapshot = { version: "", data: emptyNotices };
  const store = {
    read: () => snapshot,
    write: (data, version) =>
      version === snapshot.version
        ? (snapshot = { data, version: "next" })
        : null,
  };
  const host = "www.spor3sandnes.no";
  const call = async (body, headers = {}, settings = env, handler = admin) => {
    const req = {
      method: body ? "POST" : "GET",
      body,
      headers: {
        host,
        origin: "https://" + host,
        "content-type": "application/json",
        ...headers,
      },
      socket: { remoteAddress: "another" },
    };
    const res = {
      headers: {},
      setHeader(k, v) {
        this.headers[k] = v;
      },
      end(value) {
        this.body = JSON.parse(value);
      },
    };
    await handler(req, res, store, settings);
    return res;
  };
  const save = { action: "save", data, version: "" };
  assert.equal((await call()).statusCode, 401);
  assert.equal((await call(save)).statusCode, 401);
  assert.equal((await call(save, {}, {})).statusCode, 503);
  assert.equal((await call(save, { host: "other.invalid" })).statusCode, 403);
  const response = await call({ action: "login", password, remember: true });
  assert.equal(response.statusCode, 200);
  const token = { cookie: response.headers["Set-Cookie"].split(";")[0] };
  assert.equal(
    (await call(save, { ...token, origin: "https://other.invalid" }))
      .statusCode,
    403,
  );
  assert.equal((await call({ ...save, data: null }, token)).statusCode, 400);
  assert.deepEqual((await call(undefined, token)).body.data, emptyNotices);
  assert.equal((await call(save, token)).statusCode, 200);
  assert.equal((await call(save, token)).statusCode, 409);
  assert.deepEqual((await call(undefined, {}, env, publicNotices)).body, data);
  assert.equal((await call(save, {}, env, publicNotices)).statusCode, 405);
  assert.match(
    (await call({ action: "logout" }, token)).headers["Set-Cookie"],
    /Max-Age=0/,
  );
});

test("Serveren sjekker språk, datoer, overlapp og kjøkkentider over midnatt", () => {
  assert.deepEqual(parseNotices({ ...data, private: "ignored" }), data);
  for (const changes of [
    { nb: " " },
    { en: "" },
    { start: "2027-02-29" },
    { end: "2027-05-15" },
    { link: "external" },
  ])
    assert.throws(() =>
      parseNotices({ ...data, banners: [{ ...banner, ...changes }] }),
    );
  assert.throws(() =>
    parseNotices({
      ...data,
      banners: [banner, { ...banner, start: banner.end }],
    }),
  );
  assert.throws(() => parseNotices({ ...data, exceptions: [row, row] }));
  for (const changes of [
    { open: null },
    { kitchen: "13:30" },
    { kitchenClose: "24:59" },
    { kitchenClose: "00:45" },
  ])
    assert.throws(() =>
      parseNotices({ ...data, exceptions: [{ ...row, ...changes }] }),
    );
  assert.doesNotThrow(() =>
    parseNotices({ ...data, exceptions: [{ ...row, kitchenClose: "00:15" }] }),
  );
});
