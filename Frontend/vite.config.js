import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Where the backend runs during development. Override with BACKEND_URL.
const backend = process.env.BACKEND_URL || "http://127.0.0.1:8000";

export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { port: 5173, proxy: { "/api": backend } },
});
