import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as controller from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";
import { AppError } from "../utils/app-error";
import { authSchemas } from "../validators/auth.validator";

const router = Router();
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(
      new AppError(
        429,
        "RATE_LIMITED",
        "Too many login attempts; try again later",
      ),
    ),
});
router.post(
  "/login",
  loginLimit,
  validate(authSchemas.login),
  asyncHandler(controller.login),
);
router.get(
  "/me",
  requireAuth,
  validate(authSchemas.me),
  asyncHandler(controller.me),
);
export default router;
