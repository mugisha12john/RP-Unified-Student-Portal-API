const auth = [{ bearerAuth: [] }];
export const workflowPaths = {
  "/api/permissions": {
    get: {
      tags: ["Student services"],
      summary: "List own permissions (student) or all (lecturer)",
      security: auth,
      responses: { "200": { description: "Paginated permissions" } },
    },
    post: {
      tags: ["Student services"],
      summary: "Request permission (student)",
      security: auth,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              reason: "Medical appointment",
              start_date: "2026-12-20",
              end_date: "2026-12-20",
            },
          },
        },
      },
      responses: { "201": { description: "Pending request" } },
    },
  },
  "/api/permissions/{id}/status": {
    patch: {
      tags: ["Student services"],
      summary: "Review permission (lecturer)",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "200": { description: "Reviewed request" } },
    },
  },
  "/api/logbook": {
    get: {
      tags: ["E-logbook"],
      summary: "List own entries (student) or all (lecturer)",
      security: auth,
      responses: { "200": { description: "Paginated logbook" } },
    },
    post: {
      tags: ["E-logbook"],
      summary: "Create a logbook entry (student)",
      security: auth,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              entry_date: "2026-12-10",
              activity: "Configured the lab network",
            },
          },
        },
      },
      responses: { "201": { description: "Pending entry" } },
    },
  },
  "/api/logbook/{id}": {
    put: {
      tags: ["E-logbook"],
      summary: "Edit own pending entry",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "200": { description: "Updated entry" } },
    },
    delete: {
      tags: ["E-logbook"],
      summary: "Delete own pending entry",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "204": { description: "Deleted" } },
    },
  },
  "/api/logbook/{id}/review": {
    patch: {
      tags: ["E-logbook"],
      summary: "Review entry (lecturer)",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "200": { description: "Reviewed entry" } },
    },
  },
  "/api/logbook/{id}/attachments": {
    post: {
      tags: ["E-logbook"],
      summary: "Attach a file URL (entry owner)",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: { file_url: "https://files.example.test/report.pdf" },
          },
        },
      },
      responses: { "201": { description: "Attachment URL" } },
    },
  },
};
