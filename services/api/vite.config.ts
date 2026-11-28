import { defineConfig } from "vite-plus";

// `vp pack` bundles the API (and the workspace @abnv/shared source it imports, plus the
// generated Prisma client) into dist/ so the Vercel function needs no TypeScript at runtime.
export default defineConfig({
  pack: {
    entry: ["src/index.ts"],
    platform: "node",
    format: "esm",
    dts: false,
    deps: { alwaysBundle: ["@abnv/shared"] },
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
