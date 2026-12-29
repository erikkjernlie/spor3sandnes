import { createServer } from "node:http";
import { once } from "node:events";
import assert from "node:assert/strict";
import test from "node:test";
import { blobStore } from "../server/storage.js";
import { emptyNotices } from "../src/data/notices.js";

test("Blob leser og lagrer bare offentlige data og krever riktig versjon", async (t) => {
  const oldToken = process.env.BLOB_READ_WRITE_TOKEN;
  process.env.BLOB_READ_WRITE_TOKEN = "test";
  t.after(() => {
    if (oldToken === undefined) delete process.env.BLOB_READ_WRITE_TOKEN;
    else process.env.BLOB_READ_WRITE_TOKEN = oldToken;
  });

  const data = {
    banners: [
      {
        start: "2027-05-16",
        end: "2027-05-17",
        nb: "Hei",
        en: "Hi",
        link: "hours",
      },
    ],
    exceptions: [],
  };
  let content, etag;
  const server = createServer(async (req, res) => {
    function send(status, value) {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(value));
    }
    const request = new URL(req.url, origin);
    if (request.pathname === "/site/notices.json") {
      if (request.searchParams.get("v") !== etag) return send(400, {});
      return send(200, content);
    }
    if (req.method === "PUT") {
      if (request.searchParams.get("pathname") !== "site/notices.json")
        return send(400, { error: { code: "bad_request" } });
      if (req.headers["x-if-match"] !== etag)
        return send(412, { error: { code: "precondition_failed" } });
      let raw = "";
      for await (const chunk of req) raw += chunk;
      content = JSON.parse(raw);
      etag = etag ? "second" : "first";
    }
    if (!etag) return send(404, { error: { code: "not_found" } });
    send(200, { etag, url: origin + "/site/notices.json" });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  const oldUrl = process.env.VERCEL_BLOB_API_URL;
  process.env.VERCEL_BLOB_API_URL = origin;
  t.after(() => {
    server.close();
    if (oldUrl === undefined) delete process.env.VERCEL_BLOB_API_URL;
    else process.env.VERCEL_BLOB_API_URL = oldUrl;
  });
  assert.deepEqual(await blobStore.read(), { data: emptyNotices, version: "" });
  const saved = await blobStore.write(data, "");
  assert.equal(saved.version, "first");
  assert.deepEqual(await blobStore.read(), saved);
  assert.equal(await blobStore.write(emptyNotices, "stale"), null);
  assert.equal(
    (await blobStore.write(emptyNotices, saved.version)).version,
    "second",
  );
  assert.deepEqual((await blobStore.read()).data, emptyNotices);
});
