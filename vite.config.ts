import { localAdmin } from "./scripts/local-admin.js";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(({ isPreview }) => ({
  // Production has a real HTML document per route. Don't mask missing pages in preview.
  appType: isPreview ? "mpa" : "spa",
  cacheDir: "node_modules/.vite-spor3",
  server: {
    port: 3000,
  },
  plugins: [react(), localAdmin],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
