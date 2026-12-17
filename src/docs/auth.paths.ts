export const authPaths = {
  "/api/auth/login": {
    post: {
      tags: ["Auth"],
      summary: "Log in",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: { email: "student@rp-demo.test", password: "Student123!" },
          },
        },
      },
      responses: {
        "200": {
          description: "JWT and public user profile",
          content: {
            "application/json": {
              example: {
                success: true,
                data: {
                  token: "eyJhbGciOi...",
                  user: {
                    id: 1,
                    email: "student@rp-demo.test",
                    role: "student",
                  },
                },
              },
            },
          },
        },
        "401": { description: "Invalid credentials" },
        "429": { description: "Login rate limit reached" },
      },
    },
  },
  "/api/auth/me": {
    get: {
      tags: ["Auth"],
      summary: "Get the logged-in profile",
      security: [{ bearerAuth: [] }],
      responses: {
        "200": { description: "Public profile" },
        "401": { description: "Missing or invalid token" },
      },
    },
  },
  "/api/users": {
    get: {
      tags: ["Users"],
      summary: "List users (admin)",
      security: [{ bearerAuth: [] }],
      responses: {
        "200": { description: "Paginated users" },
        "403": { description: "Admin role required" },
      },
    },
    post: {
      tags: ["Users"],
      summary: "Create user (admin)",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              reg_number: "24RP00001",
              full_name: "Aline Uwimana",
              email: "student@rp-demo.test",
              password: "Student123!",
              role: "student",
            },
          },
        },
      },
      responses: {
        "201": { description: "Created user without password hash" },
        "400": { description: "Invalid body" },
      },
    },
  },
  "/api/users/{id}": {
    get: {
      tags: ["Users"],
      summary: "Get user (admin)",
      security: [{ bearerAuth: [] }],
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: {
        "200": { description: "User" },
        "404": { description: "Not found" },
      },
    },
    put: {
      tags: ["Users"],
      summary: "Update user (admin)",
      security: [{ bearerAuth: [] }],
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "200": { description: "Updated user" } },
    },
    delete: {
      tags: ["Users"],
      summary: "Delete user (admin)",
      security: [{ bearerAuth: [] }],
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "204": { description: "Deleted" } },
    },
  },
};
