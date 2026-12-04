import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { brandHtml, isBrandId } from "./worker/brand";

/**
 * Dev server only: http://localhost:8080/?brand=hoda (or tuzh) shows a brand,
 * the way the Worker does for design.hodaumbrella.com in production.
 */
const brandPreview = (): Plugin => ({
  name: "brand-preview",
  apply: "serve",
  transformIndexHtml(html, ctx) {
    const asked = new URL(ctx.originalUrl ?? "/", "http://localhost").searchParams.get("brand");
    return isBrandId(asked) ? brandHtml(html, asked, "http://localhost:8080") : html;
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger(), brandPreview()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));
