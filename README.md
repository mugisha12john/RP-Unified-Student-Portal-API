# RP Unified Student Portal API

A prototype REST API for Rwanda Polytechnic student records and campus services. It brings common student and staff tasks together behind one API because information is otherwise split across separate services and lost-and-found reports lack a shared place. It uses made-up sample data and does not connect to live RP systems. Payments and e-learning are outside this MVP.

## Project documentation

- [Project overview, solution, ERD summary, and architecture](src/docs/project_documentation.md)
- [Detailed ERD, table explanations, relationships, and constraints](src/docs/ERD.md)
- [OpenAPI documentation source](src/docs/openapi.ts)
- [Postman collection](src/docs/RP_Unified_Student_Portal.postman_collection.json)

## Stack and architecture

Node.js, TypeScript, Express, PostgreSQL, `pg`, Zod, JWT, bcrypt, Helmet, CORS, express-rate-limit, Swagger UI, Jest and Supertest.

The API is a layered monolith: **route → controller → service → repository → PostgreSQL**. Routes attach authentication, role checks, and validation. Controllers handle HTTP and JSON responses. Services enforce business rules and ownership. Repositories contain parameterised SQL. PostgreSQL foreign keys, unique constraints, and checks protect stored data.

## Run locally

1. Install Node.js 20 or newer and create a PostgreSQL database (Neon works).
2. Copy `.env.example` to `.env`, then set `DATABASE_URL` and a random `JWT_SECRET` with at least 32 characters.
3. Install packages with `npm install`.
4. Create the tables with `npm run migrate`.
5. Load sample accounts and a course with `npm run seed`.
6. Start the API with `npm run dev`.

The API listens on `http://localhost:3000`. Health is at `/health`; Swagger UI is at `/api-docs`.

## Demo accounts

All sample accounts use the password `Student123!`.

| Role     | Email                   |
| -------- | ----------------------- |
| Student  | `student@rp-demo.test`  |
| Lecturer | `lecturer@rp-demo.test` |
| Admin    | `admin@rp-demo.test`    |

Sample accounts, the course `ITLAD701`, and the student enrollment are created by the seed script. They are for local demonstrations only.

## Example requests

Log in and copy the returned token into `TOKEN`:

```sh
curl -s http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"student@rp-demo.test","password":"Student123!"}'
```

Submit an authenticated request:

```sh
curl -s http://localhost:3000/api/items \
  -H 'Authorization: Bearer TOKEN'
```

The lost and found demo is to log in as a student, report a found item, claim it from another student account, then approve the claim as admin. Approval marks the item returned and rejects its other pending claims atomically.

## API groups

- Authentication and admin user management: `/api/auth`, `/api/users`
- Courses, enrollments and marks: `/api/courses`, `/api/enrollments`
- Timetable, attendance, registrations, letters, clearances and evaluations
- Permissions and e-logbook entries with URL attachments
- Lost and found items, matching and claims

Protected routes use bearer JWTs. Lists accept `page` and `limit` (maximum 100). Successful responses use `{ "success": true, "data": ... }`; errors use `{ "success": false, "error": { "code": ..., "message": ... } }`.

## Tests and deployment

Run the Jest/Supertest suite with `npm test`. The tests cover login, a forbidden student action, and approval behavior for competing claims.

`render.yaml` describes a Render web service. Set `DATABASE_URL` and `CORS_ORIGIN` in Render; the blueprint generates `JWT_SECRET`. The start command runs migrations before starting the API. No live deployment is configured by this repository.

## Import in Postman

Import `src/docs/RP_Unified_Student_Portal.postman_collection.json` using Postman's **Import** button. Set `serverUrl` for the health check and `baseUrl` to the API root ending in `/api`. Run the matching role login request first; the collection saves its JWT into `token`. Update the ID variables to match records in your database.
