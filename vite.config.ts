import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

/* En développement (npm run dev), Vite sert l'interface sur le port 5173 et renvoie /api, /audio et /photos
   vers le serveur local (port 8091). En production, le serveur sert directement le dossier dist/. */
const API = "http://localhost:" + (process.env.API_PORT || 8091);
/* Version de démonstration sans serveur (npm run build:pages) : servie dans un sous-dossier, compilée à part. */
const PAGES = process.env.PAGES_BASE || "";

export default defineConfig({
  plugins: [react()],
  /* VITE_CACHE : pour lancer plusieurs serveurs de développement en même temps sans qu'ils se gênent */
  cacheDir: process.env.VITE_CACHE || "node_modules/.vite",
  base: PAGES || "/",
  build: {
    outDir: PAGES ? "dist-pages" : "dist",
    emptyOutDir: true,
    /* iPhone un peu anciens compris */
    target: ["es2020", "safari14"],
    cssTarget: ["safari14"],
  },
  server: {
    host: true,
    port: 5173,
    proxy: { "/api": { target: API, changeOrigin: false }, "/audio": { target: API, changeOrigin: false }, "/photos": { target: API, changeOrigin: false } },
  },
  test: { include: ["tests/unit/**/*.test.ts"], environment: "node" },
});
