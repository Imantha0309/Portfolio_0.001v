import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import adminSavePlugin from "./scripts/adminSavePlugin.js";

export default defineConfig({
  plugins: [react(), adminSavePlugin()],
});
