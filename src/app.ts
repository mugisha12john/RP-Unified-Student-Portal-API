import express from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env";
import { pool } from "./config/db";
import apiRoutes from "./routes/api.routes";
import { openApi } from "./docs/openapi";
import {
  errorHandler,
  notFoundHandler,
  requestLogger,
} from "./middleware/errors";
import { asyncHandler } from "./utils/async-handler";
import { success } from "./controllers/respond";
import { validate } from "./middleware/validate";
import { emptySchema } from "./validators/common";

const app = express();
const origins = env.CORS_ORIGIN.split(",").map((origin) => origin.trim());
app.use(helmet());
app.use(cors({ origin: origins, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(requestLogger);
app.get(
  "/health",
  validate({ params: emptySchema, query: emptySchema, body: emptySchema }),
  asyncHandler(async (_req, res) => {
    await pool.query("SELECT 1");
    return success(res, { status: "ok", timestamp: new Date().toISOString() });
  }),
);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApi));
app.use("/api", apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
