import { createApp } from "./app.ts";

/** Vercel imports this default export (see api/index.js); locally src/server.ts listens. */
const app = createApp();
export default app;
