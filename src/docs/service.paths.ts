const auth = [{ bearerAuth: [] }];
export const servicePaths = {
  "/api/timetable": {
    get: {
      tags: ["Campus services"],
      summary: "List timetable slots",
      security: auth,
      responses: { "200": { description: "Paginated slots" } },
    },
    post: {
      tags: ["Campus services"],
      summary: "Create timetable slot (admin)",
      security: auth,
      responses: {
        "201": { description: "Created" },
        "403": { description: "Admin required" },
      },
    },
  },
  "/api/timetable/{id}": {
    put: {
      tags: ["Campus services"],
      summary: "Update timetable slot (admin)",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "200": { description: "Updated" } },
    },
    delete: {
      tags: ["Campus services"],
      summary: "Delete timetable slot (admin)",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "204": { description: "Deleted" } },
    },
  },
  "/api/attendance/me": {
    get: {
      tags: ["Campus services"],
      summary: "View my attendance (student)",
      security: auth,
      responses: { "200": { description: "Paginated attendance" } },
    },
  },
  "/api/attendance": {
    post: {
      tags: ["Campus services"],
      summary: "Record attendance (course lecturer)",
      security: auth,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              enrollment_id: 1,
              session_date: "2026-12-10",
              status: "present",
            },
          },
        },
      },
      responses: {
        "201": { description: "Attendance" },
        "403": { description: "Only course lecturer" },
      },
    },
  },
  "/api/registrations/me": {
    get: {
      tags: ["Campus services"],
      summary: "List my registrations",
      security: auth,
      responses: { "200": { description: "Registrations" } },
    },
  },
  "/api/registrations": {
    post: {
      tags: ["Campus services"],
      summary: "Register for an academic year",
      security: auth,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: { academic_year: "2026", year_of_study: 2 },
          },
        },
      },
      responses: {
        "201": { description: "Registration" },
        "409": { description: "Already registered" },
      },
    },
  },
  "/api/registrations/{id}/proof": {
    get: {
      tags: ["Campus services"],
      summary: "Generate own registration proof JSON",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: {
        "200": { description: "Generated proof" },
        "403": { description: "Not your registration" },
      },
    },
  },
  "/api/admissions/me/letter": {
    get: {
      tags: ["Campus services"],
      summary: "Generate admission letter JSON",
      security: auth,
      responses: { "200": { description: "Generated letter" } },
    },
  },
  "/api/clearances": {
    get: {
      tags: ["Campus services"],
      summary: "List own clearances (student) or all (admin)",
      security: auth,
      responses: { "200": { description: "Paginated clearances" } },
    },
    post: {
      tags: ["Campus services"],
      summary: "Request a clearance (student)",
      security: auth,
      requestBody: {
        required: true,
        content: { "application/json": { example: { department: "Library" } } },
      },
      responses: { "201": { description: "Pending clearance" } },
    },
  },
  "/api/clearances/{id}": {
    patch: {
      tags: ["Campus services"],
      summary: "Decide a clearance (admin)",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "200": { description: "Updated clearance" } },
    },
  },
  "/api/evaluations/course": {
    post: {
      tags: ["Campus services"],
      summary: "Evaluate a course in your enrollment",
      security: auth,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: { enrollment_id: 1, rating: 5, comment: "Clear examples" },
          },
        },
      },
      responses: {
        "201": { description: "Evaluation" },
        "403": { description: "Not your enrollment" },
      },
    },
  },
  "/api/evaluations/practical": {
    post: {
      tags: ["Campus services"],
      summary: "Evaluate a practical session",
      security: auth,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              enrollment_id: 1,
              session_date: "2026-12-10",
              rating: 4,
              comment: "Useful lab",
            },
          },
        },
      },
      responses: { "201": { description: "Evaluation" } },
    },
  },
};
