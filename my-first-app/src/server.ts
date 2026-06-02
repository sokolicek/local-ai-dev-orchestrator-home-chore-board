import { buildApp } from "./app.js";

const app = await buildApp();

const port = Number(process.env.APP_PORT ?? 3000);

try {
  await app.listen({ host: "0.0.0.0", port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}

async function shutdown() {
  await app.close();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
