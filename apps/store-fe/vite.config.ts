import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { lazyPlugins } from "vite-plus";

export default defineConfig({
  lint: {
    plugins: ["react", "typescript", "oxc"],
    rules: {
      "react/rules-of-hooks": "error",
      "react/only-export-components": ["warn", { allowConstantExport: true }],
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    options: { typeAware: true, typeCheck: true },
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
  },
  plugins: lazyPlugins(() => [react()]),
  server: {
    port: 5173,
    strictPort: true,
    // In development the API runs on :4000; production uses VITE_API_URL.
    proxy: { "/api": "http://localhost:4000" },
  },
});
