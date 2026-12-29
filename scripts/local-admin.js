import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { loadEnv } from "vite";
import { admin, publicNotices } from "../server/http.js";
import { emptyNotices } from "../src/data/notices.js";

// Development and preview always use local data, even with Vercel credentials.
const file = ".context/tmp/admin-notices.json";
const store = {
  read() {
    try {
      return JSON.parse(readFileSync(file, "utf8"));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      return { data: emptyNotices, version: "" };
    }
  },
  write(data, version) {
    if (version !== this.read().version) return null;
    const result = { data, version: randomUUID() };
    mkdirSync(".context/tmp", { recursive: true });
    writeFileSync(file + ".tmp", JSON.stringify(result));
    renameSync(file + ".tmp", file);
    return result;
  },
};

function configure(server) {
  const env = loadEnv("development", process.cwd(), "ADMIN_");
  server.middlewares.use("/api/admin", (req, res, next) => {
    admin(req, res, store, env, true).catch(next);
  });
  server.middlewares.use("/api/notices", (req, res, next) => {
    publicNotices(req, res, store).catch(next);
  });
  server.middlewares.use("/api/menu", (_, res) => {
    res.writeHead(307, { Location: "/meny.pdf" }).end();
  });
}

export const localAdmin = {
  name: "local-admin",
  apply: "serve",
  configureServer: configure,
  configurePreviewServer: configure,
};
