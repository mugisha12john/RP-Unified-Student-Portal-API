# RP Unified Student Portal API — Project Documentation

## Problem

Students use separate systems for records, academic services, and e-logbooks. Information is spread across platforms, making routine tasks harder to manage. Lost and found reports also lack one shared campus location. Rwanda Polytechnic students and staff need a clearer way to access these services.

## Solution

The RP Unified Student Portal API provides one REST backend for student records and campus services. It supports student, lecturer, and admin roles, including courses and marks, timetable, attendance, registrations, clearances, permissions, e-logbook entries, and lost and found. Lost-item matching and found-item claims are also supported.

This is a prototype using sample data. It does not connect to live Rwanda Polytechnic systems. E-learning integration and payments are future work and are not included in this version.

## Entity relationship diagram

The diagram shows the main database relationships. The [detailed ERD](ERD.md) lists each table's columns and constraints.

```mermaid
erDiagram
    USERS ||--o{ COURSES : teaches
    USERS ||--o{ ENROLLMENTS : studies
    COURSES ||--o{ ENROLLMENTS : includes
    COURSES ||--o{ TIMETABLE_SLOTS : scheduled
    ENROLLMENTS ||--o{ ATTENDANCE : records
    USERS ||--o{ REGISTRATIONS : registers
    USERS ||--o{ CLEARANCES : requests
    ENROLLMENTS ||--o| COURSE_EVALUATIONS : evaluated
    ENROLLMENTS ||--o{ PRACTICAL_EVALUATIONS : evaluated
    USERS ||--o{ PERMISSIONS : requests
    USERS |o--o{ PERMISSIONS : reviews
    USERS ||--o{ LOGBOOK_ENTRIES : writes
    USERS |o--o{ LOGBOOK_ENTRIES : supervises
    LOGBOOK_ENTRIES ||--o{ ATTACHMENTS : contains
    USERS ||--o{ ITEMS : reports
    ITEMS ||--o{ CLAIMS : receives
    USERS ||--o{ CLAIMS : submits
```

## Architecture

The project is a layered monolith. An API request moves through these layers:

```text
Route → Controller → Service → Repository → PostgreSQL
```

- **Routes** map HTTP methods and paths, then attach authentication, role, and validation middleware.
- **Controllers** read validated request data and return JSON responses. They contain no SQL or business rules.
- **Services** enforce business rules and ownership, and coordinate transactions such as claim approval.
- **Repositories** contain parameterized SQL and database access only.
- **PostgreSQL** stores the application records with foreign keys, unique constraints, and status/range checks.

## Technology and security

The API uses Node.js, TypeScript, Express, PostgreSQL with `pg`, Zod, JWT, and bcrypt. Helmet, CORS, and login rate limiting provide additional request protections. Passwords are hashed, secrets are loaded from environment variables, and Swagger UI documents the endpoints at `/api-docs`.

## Main user roles

- **Student:** views own records, timetable, attendance, and registrations; requests services; manages own e-logbook entries; reports or claims found items.
- **Lecturer:** records attendance, updates marks for assigned courses, and reviews permissions and logbook entries.
- **Admin:** manages users and courses, timetable, clearances, and claim decisions.

## Data integrity

Each application table has an integer `id` primary key. Foreign keys connect records to their owners and parent records. A database trigger rejects claims unless the item is found. Approving a claim marks the item returned and rejects other pending claims for that item in the same transaction.
