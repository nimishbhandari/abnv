import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: ["**/src/generated/**", "**/prisma/migrations/**"],
  },
  lint: {
    ignorePatterns: ["**/src/generated/**", "**/dist/**"],
    options: { typeAware: true, typeCheck: true },
  },
  run: {
    cache: true,
  },
});
