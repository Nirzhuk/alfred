import { cpSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The marketing site only. The desktop app's Vite config lives at the repo root
// and is never hosted (see .claude/rules/desktop-only.md).
const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root,
  publicDir: false,
  plugins: [
    react(),
    {
      // ponytail: index.html keeps its classic landing.js, which builds app
      // logo paths at runtime, so both are copied as-is instead of bundled.
      name: "copy-classic-landing",
      apply: "build",
      closeBundle() {
        cpSync(resolve(root, "landing.js"), resolve(root, "dist/landing.js"));
        cpSync(resolve(root, "assets"), resolve(root, "dist/assets"), { recursive: true });
      },
    },
  ],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    assetsDir: "_app",
    rollupOptions: {
      input: {
        index: resolve(root, "index.html"),
        notFound: resolve(root, "404.html"),
        supporter: resolve(root, "supporter.html"),
      },
    },
  },
});
