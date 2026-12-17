import { authPaths } from "./auth.paths";
import { academicPaths } from "./academic.paths";
import { servicePaths } from "./service.paths";
import { workflowPaths } from "./workflow.paths";
import { itemPaths } from "./items.paths";

export const openApi = {
  openapi: "3.0.3",
  info: {
    title: "RP Unified Student Portal API",
    version: "1.0.0",
    description:
      "Prototype API with made-up data. E-learning and payments are future work.",
  },
  servers: [{ url: "/" }],
  tags: [
    { name: "Auth" },
    { name: "Users" },
    { name: "Academics" },
    { name: "Campus services" },
    { name: "Student services" },
    { name: "E-logbook" },
    { name: "Lost and found" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      ApiError: {
        type: "object",
        example: {
          success: false,
          error: {
            code: "FORBIDDEN",
            message: "You do not have permission to perform this action",
          },
        },
      },
      ApiSuccess: {
        type: "object",
        example: { success: true, data: { id: 1 } },
      },
    },
  },
  paths: {
    ...authPaths,
    ...academicPaths,
    ...servicePaths,
    ...workflowPaths,
    ...itemPaths,
  },
};
