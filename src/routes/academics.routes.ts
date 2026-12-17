import { Router } from "express";
import * as controller from "../controllers/academics.controller";
import { allowRoles, requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";
import { academicSchemas } from "../validators/academics.validator";

export const courseRoutes = Router();
courseRoutes.use(requireAuth);
courseRoutes.get(
  "/",
  validate(academicSchemas.list),
  asyncHandler(controller.listCourses),
);
courseRoutes.post(
  "/",
  allowRoles("admin"),
  validate(academicSchemas.createCourse),
  asyncHandler(controller.createCourse),
);
courseRoutes.put(
  "/:id",
  allowRoles("admin"),
  validate(academicSchemas.updateCourse),
  asyncHandler(controller.updateCourse),
);
courseRoutes.delete(
  "/:id",
  allowRoles("admin"),
  validate(academicSchemas.deleteCourse),
  asyncHandler(controller.deleteCourse),
);

export const enrollmentRoutes = Router();
enrollmentRoutes.use(requireAuth);
enrollmentRoutes.post(
  "/",
  allowRoles("admin"),
  validate(academicSchemas.enrollment),
  asyncHandler(controller.enroll),
);
enrollmentRoutes.get(
  "/me",
  allowRoles("student"),
  validate(academicSchemas.myEnrollments),
  asyncHandler(controller.myEnrollments),
);
enrollmentRoutes.patch(
  "/:id/marks",
  allowRoles("lecturer"),
  validate(academicSchemas.marks),
  asyncHandler(controller.marks),
);
