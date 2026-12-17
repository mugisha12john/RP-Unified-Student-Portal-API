import app from "./app";
import { env } from "./config/env";
import { pool } from "./config/db";

const server = app.listen(env.PORT, () =>
  console.info(`RP Student Portal API listening on ${env.PORT}`),
);
function shutdown() {
  server.close(() => {
    void pool.end().then(() => process.exit(0));
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
