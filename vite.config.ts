import { type Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

/** Every browser this app supports reads woff2, so the larger copies of each font stay out of the build. */
const woff2Only = (): Plugin => ({
  name: "woff2-only",
  enforce: "pre",
  transform: (code, id) => (/@phosphor-icons|@fontsource/.test(id) && id.endsWith(".css") ? code.replace(/,\s*url\(["']?[^"')]+\.(?:woff|ttf|svg)(?!2)[^"')]*["']?\)\s*format\(["'][^"']+["']\)/g, "") : null),
});

// Relative base: the build works at any path, including GitHub Pages sub-folders.
export default defineConfig({ base: "./", plugins: [woff2Only(), react()], test: { dir: "tests" } });
