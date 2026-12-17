import { Router } from "express";
import * as controller from "../controllers/items.controller";
import { allowRoles, requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";
import { itemSchemas as schema } from "../validators/items.validator";

export const itemRoutes = Router();
itemRoutes.use(requireAuth);
itemRoutes.get("/", validate(schema.list), asyncHandler(controller.list));
itemRoutes.get(
  "/:id/matches",
  validate(schema.matches),
  asyncHandler(controller.matches),
);
itemRoutes.get("/:id", validate(schema.one), asyncHandler(controller.one));
itemRoutes.post("/", validate(schema.create), asyncHandler(controller.create));
itemRoutes.put(
  "/:id",
  validate(schema.update),
  asyncHandler(controller.update),
);
itemRoutes.delete(
  "/:id",
  validate(schema.remove),
  asyncHandler(controller.remove),
);
itemRoutes.post(
  "/:id/claims",
  allowRoles("student"),
  validate(schema.claim),
  asyncHandler(controller.claim),
);

export const claimRoutes = Router();
claimRoutes.patch(
  "/:id/status",
  requireAuth,
  allowRoles("admin"),
  validate(schema.claimStatus),
  asyncHandler(controller.claimStatus),
);
