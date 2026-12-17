import { Router } from "express";
import * as controller from "../controllers/users.controller";
import { allowRoles, requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";
import { userSchemas } from "../validators/users.validator";

const router = Router();
router.use(requireAuth, allowRoles("admin"));
router.get("/", validate(userSchemas.list), asyncHandler(controller.list));
router.get("/:id", validate(userSchemas.one), asyncHandler(controller.one));
router.post("/", validate(userSchemas.create), asyncHandler(controller.create));
router.put(
  "/:id",
  validate(userSchemas.update),
  asyncHandler(controller.update),
);
router.delete(
  "/:id",
  validate(userSchemas.remove),
  asyncHandler(controller.remove),
);
export default router;
