const auth = [{ bearerAuth: [] }];
export const itemPaths = {
  "/api/items": {
    get: {
      tags: ["Lost and found"],
      summary: "Search and list items",
      security: auth,
      parameters: [
        { in: "query", name: "page", schema: { type: "integer", default: 1 } },
        {
          in: "query",
          name: "limit",
          schema: { type: "integer", default: 20 },
        },
        {
          in: "query",
          name: "type",
          schema: { type: "string", enum: ["lost", "found"] },
        },
        {
          in: "query",
          name: "status",
          schema: { type: "string", enum: ["open", "returned"] },
        },
      ],
      responses: { "200": { description: "Paginated items" } },
    },
    post: {
      tags: ["Lost and found"],
      summary: "Report a lost or found item",
      security: auth,
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              title: "Black backpack",
              description: "Small black backpack with a blue tag",
              type: "found",
              location: "Library entrance",
            },
          },
        },
      },
      responses: { "201": { description: "Created item" } },
    },
  },
  "/api/items/{id}": {
    get: {
      tags: ["Lost and found"],
      summary: "Get an item",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "200": { description: "Item" } },
    },
    put: {
      tags: ["Lost and found"],
      summary: "Edit own open item",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: {
        "200": { description: "Updated item" },
        "403": { description: "Not owner" },
      },
    },
    delete: {
      tags: ["Lost and found"],
      summary: "Delete own item",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      responses: { "204": { description: "Deleted" } },
    },
  },
  "/api/items/{id}/matches": {
    get: {
      tags: ["Lost and found"],
      summary: "Find opposite type by similar title or location",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
        { in: "query", name: "page", schema: { type: "integer", default: 1 } },
        {
          in: "query",
          name: "limit",
          schema: { type: "integer", default: 20 },
        },
      ],
      responses: { "200": { description: "Paginated matching items" } },
    },
  },
  "/api/items/{id}/claims": {
    post: {
      tags: ["Lost and found"],
      summary: "Claim a found item (student)",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            example: {
              proof: "The backpack has my initials inside the front pocket.",
            },
          },
        },
      },
      responses: {
        "201": { description: "Pending claim" },
        "403": { description: "Item is not claimable" },
      },
    },
  },
  "/api/claims/{id}/status": {
    patch: {
      tags: ["Lost and found"],
      summary: "Approve or reject a claim (admin)",
      security: auth,
      parameters: [
        { in: "path", name: "id", required: true, schema: { type: "integer" } },
      ],
      requestBody: {
        required: true,
        content: { "application/json": { example: { status: "approved" } } },
      },
      responses: {
        "200": {
          description:
            "Approval marks the item returned and rejects other pending claims",
        },
        "409": { description: "Claim is no longer pending" },
      },
    },
  },
};
