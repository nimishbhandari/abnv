import { createApp } from "./app.ts";

const port = Number(process.env.PORT || 4000);

createApp().listen(port, () => {
  console.info(`abnv API listening on http://localhost:${port}/api`);
});
