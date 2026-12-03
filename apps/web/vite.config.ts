import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// Consume the workspace packages from TypeScript source (clean ESM named
// exports for Vite/Rollup). The server instead uses their compiled CJS dist.
const src = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react()],
  // Monorepo-root .env (VITE_SERVER_URL, etc.)
  envDir: src("../.."),
  resolve: {
    alias: {
      "@ashen-crown/shared": src("../../packages/shared/src/index.ts"),
      "@ashen-crown/game-engine": src("../../packages/game-engine/src/index.ts"),
    },
  },
  server: {
    port: 5173,
    host: true, // expose on LAN so multiple devices can test multiplayer
  },
});
