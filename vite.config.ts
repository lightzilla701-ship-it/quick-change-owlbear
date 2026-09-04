import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    cors: {
      origin: "https://www.owlbear.rodeo",
    },
  },
  build: {
    rollupOptions: {
      input: {
        background: "index.html",
        forms: "forms.html",
        hud: "hud.html",
      },
    },
  },
});
