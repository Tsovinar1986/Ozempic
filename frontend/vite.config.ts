import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// In development, /api (HTTP + the WebRTC signaling WebSocket) goes to the FastAPI backend.
// If the backend runs on another address, set API_TARGET in frontend/.env.local
// (e.g. API_TARGET=http://localhost:8010) or as an environment variable.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = process.env.API_TARGET ?? env.API_TARGET ?? "http://localhost:8000";
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: { "/api": { target, changeOrigin: true, ws: true } },
    },
  };
});
