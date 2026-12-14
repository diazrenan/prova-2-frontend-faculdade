import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],
  root: "resources",
  build: {
    rollupOptions: {
      input: {
        addresses: resolve(__dirname, "resources/addresses.html"),
        courses: resolve(__dirname, "resources/courses.html"),
        enrollments: resolve(__dirname, "resources/enrollments.html"),
        search: resolve(__dirname, "resources/search.html"),
        chat: resolve(__dirname, "resources/chat.html"),
      },
    },
    outDir: "../public",
    emptyOutDir: true,
  },
  server: {
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
