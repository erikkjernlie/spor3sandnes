import {
  head,
  put,
  BlobNotFoundError,
  BlobPreconditionFailedError,
} from "@vercel/blob";
import { emptyNotices, parseNotices } from "../src/data/notices.js";

const path = "site/notices.json";
export const blobStore = {
  async read() {
    let meta;
    try {
      meta = await head(path);
    } catch (error) {
      if (error instanceof BlobNotFoundError)
        return { data: emptyNotices, version: "" };
      throw error;
    }
    if (!meta.etag) throw new Error("Missing Blob version");
    const url = new URL(meta.url);
    url.searchParams.set("v", meta.etag);
    const result = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!result.ok) throw new Error("Could not read notices");
    return { data: parseNotices(await result.json()), version: meta.etag };
  },
  async write(data, version) {
    try {
      const saved = await put(path, JSON.stringify(data), {
        access: "public",
        contentType: "application/json",
        addRandomSuffix: false,
        cacheControlMaxAge: 60,
        allowOverwrite: Boolean(version),
        ifMatch: version || undefined,
      });
      return { data, version: saved.etag };
    } catch (error) {
      if (
        error instanceof BlobPreconditionFailedError ||
        (!version && /already exists/i.test(error.message))
      )
        return null;
      throw error;
    }
  },
};
