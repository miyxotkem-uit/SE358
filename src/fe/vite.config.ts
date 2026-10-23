import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // public/ chứa nguồn .fig và plugin tham khảo, không phải tài nguyên runtime.
  publicDir: false,
  plugins: [react(), tailwindcss()],
  server: { proxy: { "/api": "http://127.0.0.1:8080" } },
  // Prebundle primitive dùng ở gallery để dev không reload mất state.
  optimizeDeps: {
    include: [
      "@base-ui/react/menu",
      "@base-ui/react/field",
      "@base-ui/react/select",
      "react-dom",
    ],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
