import { authConfig, login } from "./auth.js";
import { parseNotices } from "../src/data/notices.js";

function respond(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

export async function publicNotices(req, res, store) {
  if (req.method !== "GET") return respond(res, 405, {});
  try {
    const { data } = await store.read();
    res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
    res.setHeader("Vercel-CDN-Cache-Control", "public, s-maxage=60");
    return respond(res, 200, data);
  } catch {
    return respond(res, 503, {});
  }
}

async function readBody(req) {
  const maxBytes = 64 * 1024;
  if (Number(req.headers["content-length"]) > maxBytes) return null;
  // Vercel parses JSON automatically. Local Vite supplies a Node stream.
  if (req.body !== undefined) return req.body;
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > maxBytes) return null;
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export async function admin(req, res, store, env, local = false) {
  res.setHeader("Cache-Control", "private, no-store");
  const fail = (status, error) => respond(res, status, { error });
  const host = req.headers.host;
  // A previous deployment must not remain a way to edit after key rotation.
  if (
    local
      ? !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
      : !["www.spor3sandnes.no", "spor3sandnes.no"].includes(host)
  )
    return fail(403, "Åpne administrasjon på riktig domene.");
  const auth = authConfig(env, local);
  if (!auth) return fail(503, "Adminpassordet er ikke konfigurert.");
  const allowed = auth.authorized(req.headers.cookie);
  const unauthorized = () => fail(401, "Logg inn for å fortsette.");
  const unavailable = () => fail(503, "Kunne ikke nå lagringen. Prøv igjen.");
  if (req.method === "GET") {
    if (!allowed) return unauthorized();
    try {
      return respond(res, 200, await store.read());
    } catch {
      return unavailable();
    }
  }
  if (req.method !== "POST") return fail(405, "Ugyldig metode.");
  if (
    req.headers.origin !== (local ? "http://" : "https://") + host ||
    req.headers["content-type"]?.split(";")[0] !== "application/json"
  )
    return fail(403, "Forespørselen ble avvist.");
  const body = await readBody(req).catch(() => null);
  if (!body) return fail(400, "Ugyldig forespørsel.");
  if (body.action === "logout") {
    res.setHeader("Set-Cookie", auth.clear);
    return respond(res, 200, {});
  }
  if (body.action === "login") {
    const ip =
      (!local && req.headers["x-vercel-forwarded-for"]) ||
      req.socket.remoteAddress;
    const result = await login(auth, ip, body.password);
    if (result === 429)
      return fail(429, "For mange forsøk. Vent ti minutter og prøv igjen.");
    if (result !== 200) return fail(401, "Feil passord. Prøv igjen.");
    res.setHeader("Set-Cookie", auth.cookie(body.remember === true));
    return respond(res, 200, {});
  }
  if (!allowed) return unauthorized();
  if (
    body.action !== "save" ||
    typeof body.version !== "string" ||
    body.version.length > 200 ||
    /[\r\n*]/.test(body.version)
  )
    return fail(400, "Ugyldig forespørsel.");
  let data;
  try {
    data = parseNotices(body.data);
  } catch (error) {
    return fail(400, error.message);
  }
  try {
    const result = await store.write(data, body.version);
    if (!result)
      return fail(
        409,
        "Innholdet er endret fra en annen enhet. Last inn siden på nytt.",
      );
    return respond(res, 200, result);
  } catch {
    return unavailable();
  }
}
