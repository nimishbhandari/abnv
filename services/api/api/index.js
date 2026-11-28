// Vercel serverless entry: every request is rewritten here (see vercel.json) and handled by
// the bundled Express app that `pnpm build` writes to dist/.
export { default } from "../dist/index.mjs";
