import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base must match your GitHub repo name (here: /dhruva/)
export default defineConfig({
  plugins: [react()],
  base: "/dhruva/",
});
