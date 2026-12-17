import { Router } from "express";
import * as controller from "../controllers/workflow.controller";
import { allowRoles, requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";
import { workflowSchemas as schema } from "../validators/workflow.validator";

export const permissionRoutes = Router();
permissionRoutes.use(requireAuth);
permissionRoutes.get(
  "/",
  allowRoles("student", "lecturer"),
  validate(schema.list),
  asyncHandler(controller.permissions),
);
permissionRoutes.post(
  "/",
  allowRoles("student"),
  validate(schema.permission),
  asyncHandler(controller.createPermission),
);
permissionRoutes.patch(
  "/:id/status",
  allowRoles("lecturer"),
  validate(schema.permissionStatus),
  asyncHandler(controller.permissionStatus),
);

export const logbookRoutes = Router();
logbookRoutes.use(requireAuth);
logbookRoutes.get(
  "/",
  allowRoles("student", "lecturer"),
  validate(schema.logbook),
  asyncHandler(controller.logbook),
);
logbookRoutes.post(
  "/",
  allowRoles("student"),
  validate(schema.createLogbook),
  asyncHandler(controller.createLogbook),
);
logbookRoutes.put(
  "/:id",
  allowRoles("student"),
  validate(schema.updateLogbook),
  asyncHandler(controller.updateLogbook),
);
logbookRoutes.delete(
  "/:id",
  allowRoles("student"),
  validate(schema.deleteLogbook),
  asyncHandler(controller.deleteLogbook),
);
logbookRoutes.patch(
  "/:id/review",
  allowRoles("lecturer"),
  validate(schema.reviewLogbook),
  asyncHandler(controller.reviewLogbook),
);
logbookRoutes.post(
  "/:id/attachments",
  allowRoles("student"),
  validate(schema.attachment),
  asyncHandler(controller.attachment),
);
