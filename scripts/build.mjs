import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { build } from "vite";
import { checkSeo } from "./check-seo.mjs";

const {
  values: { outDir },
} = parseArgs({
  options: { outDir: { type: "string", default: "dist" } },
});

// Use Vite for both builds so aliases, TSX and production flags agree.
await build({ build: { outDir } });
const template = await readFile(join(outDir, "index.html"), "utf8");
const temp = await mkdtemp(join("node_modules", ".prerender-"));
try {
  await build({
    build: {
      ssr: "src/prerender.tsx",
      outDir: temp,
      copyPublicDir: false,
      rollupOptions: { output: { entryFileNames: "render.mjs" } },
    },
  });

  const { renderPages } = await import(pathToFileURL(join(temp, "render.mjs")));
  for (const [filename, html] of renderPages(template)) {
    const output = join(outDir, filename);
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, html);
  }
  await checkSeo(outDir);
} finally {
  await rm(temp, { recursive: true, force: true });
}
