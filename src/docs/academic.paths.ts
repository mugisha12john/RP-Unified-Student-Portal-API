const auth = [{ bearerAuth: [] }];
export const academicPaths = {
  "/api/courses": {
    get: {
      tags: ["Academics"],
      summary: "List courses",
      security: auth,
      responses: { "200": { description: "Paginated courses" } },
    },
    post: {
      tags: ["Academics"],
      summary: "Create course (admin)",
      security: auth,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              code: "ITLAD701",
              name: "API Development",
              lecturer_id: 2,
            },
          },
        },
      },
      responses: {
        "201": { description: "Course" },
        "403": { description: "Admin required" },
      },
    },
  },
  "/api/courses/{id}": {
    put: {
      tags: ["Academics"],
      summary: "Update course (admin)",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "200": { description: "Course" } },
    },
    delete: {
      tags: ["Academics"],
      summary: "Delete course (admin)",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "204": { description: "Deleted" } },
    },
  },
  "/api/enrollments": {
    post: {
      tags: ["Academics"],
      summary: "Enroll a student (admin)",
      security: auth,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: { student_id: 1, course_id: 1, academic_year: "2026" },
          },
        },
      },
      responses: {
        "201": { description: "Enrollment" },
        "409": { description: "Already enrolled" },
      },
    },
  },
  "/api/enrollments/me": {
    get: {
      tags: ["Academics"],
      summary: "Get my courses and marks",
      security: auth,
      responses: {
        "200": { description: "Paginated enrollments" },
        "403": { description: "Student role required" },
      },
    },
  },
  "/api/enrollments/{id}/marks": {
    patch: {
      tags: ["Academics"],
      summary: "Set marks (course lecturer)",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": { example: { cat_mark: 24, exam_mark: 61 } },
        },
      },
      responses: {
        "200": { description: "Updated marks" },
        "403": { description: "Only the course lecturer can update marks" },
      },
    },
  },
};
