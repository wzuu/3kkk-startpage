import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "glass-engine": ["./src/components/liquid-glass/engine.ts"],
        },
      },
    },
  },
  plugins: [react(), tailwind()],
});
