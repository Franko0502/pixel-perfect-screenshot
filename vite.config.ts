import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Sitio estático: se puede publicar en cualquier hosting de archivos (GitHub Pages, etc.).
// BASE_PATH es la carpeta donde vive el sitio, por ejemplo "/pixel-perfect-screenshot/"
// en GitHub Pages. En local queda en "/".
export default defineConfig({
  base: process.env["BASE_PATH"] ?? "/",
  resolve: { tsconfigPaths: true },
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
  ],
});
