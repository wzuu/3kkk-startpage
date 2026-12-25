import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: ["index.html"],
      output: {
        manualChunks: {
          "glass-engine": ["./packages/ui/liquid-glass/engine.ts"],
        },
      },
    },
  },
  plugins: [react(), tailwind()],
});
