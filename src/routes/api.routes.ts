import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./users.routes";
import { courseRoutes, enrollmentRoutes } from "./academics.routes";
import {
  timetableRoutes,
  attendanceRoutes,
  registrationRoutes,
  admissionRoutes,
  clearanceRoutes,
  evaluationRoutes,
} from "./operations.routes";
import { permissionRoutes, logbookRoutes } from "./workflow.routes";
import { itemRoutes, claimRoutes } from "./items.routes";

const api = Router();
api.use("/auth", authRoutes);
api.use("/users", userRoutes);
api.use("/courses", courseRoutes);
api.use("/enrollments", enrollmentRoutes);
api.use("/timetable", timetableRoutes);
api.use("/attendance", attendanceRoutes);
api.use("/registrations", registrationRoutes);
api.use("/admissions", admissionRoutes);
api.use("/clearances", clearanceRoutes);
api.use("/evaluations", evaluationRoutes);
api.use("/permissions", permissionRoutes);
api.use("/logbook", logbookRoutes);
api.use("/items", itemRoutes);
api.use("/claims", claimRoutes);
export default api;
