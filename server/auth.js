import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const options = { N: 2 ** 17, r: 8, p: 1, maxmem: 160 * 1024 * 1024 };
const lifetime = 90 * 86400;

export async function createAdminAuth(password) {
  if (!password || password.length > 256)
    throw new Error("Ugyldig passordlengde.");
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt, 64, options);
  return [salt, key.toString("hex"), randomBytes(32).toString("hex")].join(":");
}

export function authConfig(env, local = false) {
  // Accept the original two settings only when the combined one is absent.
  const config =
    env.ADMIN_AUTH ??
    [env.ADMIN_PASSWORD_HASH, env.ADMIN_SESSION_SECRET].join(":");
  const [salt, expected, secret, ...extra] = config.split(":");
  const hash = salt + ":" + expected;
  if (
    extra.length ||
    !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash) ||
    !/^[a-f0-9]{64}$/.test(secret)
  )
    return null;

  const name = local ? "spor3-local" : "__Host-spor3";
  const attrs =
    "; Path=/; HttpOnly; SameSite=Strict" + (local ? "" : "; Secure");
  // Rotating ADMIN_AUTH invalidates outstanding sessions.
  const sign = (data) =>
    createHmac("sha256", secret)
      .update(hash + ":" + data)
      .digest("hex");

  return {
    async verify(password) {
      const actual = await derive(password, salt, 64, options);
      return timingSafeEqual(actual, Buffer.from(expected, "hex"));
    },
    cookie(remember, now = Date.now()) {
      const exp = Math.floor(now / 1000) + (remember ? lifetime : 8 * 3600);
      const data = exp + "." + randomBytes(16).toString("hex");
      return (
        name +
        "=" +
        data +
        "." +
        sign(data) +
        attrs +
        (remember ? "; Max-Age=" + lifetime : "")
      );
    },
    clear: name + "=" + attrs + "; Max-Age=0",
    authorized(header = "", now = Date.now()) {
      const value = header
        .split(/;\s*/)
        .find((c) => c.startsWith(name + "="))
        ?.slice(name.length + 1);
      if (!value || !/^\d{10}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(value))
        return false;
      const [exp, nonce, mac] = value.split(".");
      return (
        Number(exp) * 1000 > now &&
        timingSafeEqual(
          Buffer.from(mac, "hex"),
          Buffer.from(sign(exp + "." + nonce), "hex"),
        )
      );
    },
  };
}

// Backstop per running instance. Limit concurrent memory-intensive scrypt work
// as well as attempts from a single address. The Vercel WAF can cap all instances.
const attempts = new Map();
let verifying = false;
export async function login(auth, ip, password) {
  const now = Date.now();
  for (const [key, row] of attempts) if (row.until <= now) attempts.delete(key);
  const row = attempts.get(ip) ?? { count: 0, until: now + 10 * 60_000 };
  if (verifying || row.count >= 5 || attempts.size >= 2000) return 429;
  row.count++;
  attempts.set(ip, row);
  verifying = true;
  try {
    if (
      typeof password !== "string" ||
      !password ||
      password.length > 256 ||
      !(await auth.verify(password))
    )
      return 401;
    attempts.delete(ip);
    return 200;
  } finally {
    verifying = false;
  }
}
