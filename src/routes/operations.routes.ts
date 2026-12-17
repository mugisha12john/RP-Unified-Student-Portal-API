import { Router } from "express";
import * as controller from "../controllers/operations.controller";
import { allowRoles, requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";
import { operationsSchemas as schema } from "../validators/operations.validator";

export const timetableRoutes = Router();
timetableRoutes.use(requireAuth);
timetableRoutes.get(
  "/",
  validate(schema.list),
  asyncHandler(controller.timetable),
);
timetableRoutes.post(
  "/",
  allowRoles("admin"),
  validate(schema.createSlot),
  asyncHandler(controller.createSlot),
);
timetableRoutes.put(
  "/:id",
  allowRoles("admin"),
  validate(schema.updateSlot),
  asyncHandler(controller.updateSlot),
);
timetableRoutes.delete(
  "/:id",
  allowRoles("admin"),
  validate(schema.remove),
  asyncHandler(controller.deleteSlot),
);

export const attendanceRoutes = Router();
attendanceRoutes.use(requireAuth);
attendanceRoutes.get(
  "/me",
  allowRoles("student"),
  validate(schema.attendance),
  asyncHandler(controller.attendance),
);
attendanceRoutes.post(
  "/",
  allowRoles("lecturer"),
  validate(schema.recordAttendance),
  asyncHandler(controller.recordAttendance),
);

export const registrationRoutes = Router();
registrationRoutes.use(requireAuth, allowRoles("student"));
registrationRoutes.get(
  "/me",
  validate(schema.registrationList),
  asyncHandler(controller.registrations),
);
registrationRoutes.post(
  "/",
  validate(schema.register),
  asyncHandler(controller.register),
);
registrationRoutes.get(
  "/:id/proof",
  validate(schema.proof),
  asyncHandler(controller.proof),
);

export const admissionRoutes = Router();
admissionRoutes.get(
  "/me/letter",
  requireAuth,
  allowRoles("student"),
  validate(schema.letter),
  asyncHandler(controller.letter),
);

export const clearanceRoutes = Router();
clearanceRoutes.use(requireAuth, allowRoles("student", "admin"));
clearanceRoutes.get(
  "/",
  validate(schema.clearanceList),
  asyncHandler(controller.clearances),
);
clearanceRoutes.post(
  "/",
  allowRoles("student"),
  validate(schema.clearanceCreate),
  asyncHandler(controller.createClearance),
);
clearanceRoutes.patch(
  "/:id",
  allowRoles("admin"),
  validate(schema.clearanceUpdate),
  asyncHandler(controller.updateClearance),
);

export const evaluationRoutes = Router();
evaluationRoutes.use(requireAuth, allowRoles("student"));
evaluationRoutes.post(
  "/course",
  validate(schema.courseEvaluation),
  asyncHandler(controller.courseEvaluation),
);
evaluationRoutes.post(
  "/practical",
  validate(schema.practicalEvaluation),
  asyncHandler(controller.practicalEvaluation),
);
