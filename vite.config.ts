import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const qepTarget = env.QEP_API_TARGET || "http://127.0.0.1:8765";
  const workspaceTarget = env.WORKSPACE_API_TARGET || "http://127.0.0.1:8770";
  const apiProxy = {
    "/api/workspace": {
      target: workspaceTarget,
      changeOrigin: true,
      configure(proxy: { on: (event: string, listener: (request: { removeHeader: (name: string) => void }) => void) => void }) {
        proxy.on("proxyReq", (request) => request.removeHeader("origin"));
      },
    },
    "/api": {
      target: qepTarget,
      changeOrigin: true,
      configure(proxy: { on: (event: string, listener: (request: { removeHeader: (name: string) => void }) => void) => void }) {
        // QEP accepts same-origin browser requests. The local Vite proxy is the
        // trusted same-machine boundary, so do not forward the browser Origin.
        proxy.on("proxyReq", (request) => request.removeHeader("origin"));
      },
    },
  };

  return {
    plugins: [react()],
    server: { proxy: apiProxy },
    preview: { proxy: apiProxy },
  };
});
