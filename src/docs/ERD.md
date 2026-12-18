# RP Unified Student Portal ERD

This ERD describes the application tables created by `migrations/001_initial.sql`. Each table has an integer `id` primary key. The diagram shows how records connect; the table reference below explains their fields, ownership, and database rules.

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

## How to read the relationships

`||` means exactly one related record. `o{` means zero or many. `o|` means zero or one. For example, every enrollment belongs to exactly one student and one course; it can have zero or one course evaluation.

## Fields by table

All names and SQL types below match the migration. `PK` means primary key, `FK` means foreign key, and `UK` means unique key.

### `users`

`id` SERIAL PK; `reg_number` VARCHAR(50) UK, nullable but required for students; `full_name` VARCHAR(160) NOT NULL; `email` VARCHAR(254) UK NOT NULL; `password_hash` TEXT NOT NULL; `role` VARCHAR(20) NOT NULL, checked against student/lecturer/admin; `created_at` TIMESTAMPTZ NOT NULL, defaults to now.

### `courses`

`id` SERIAL PK; `code` VARCHAR(30) UK NOT NULL; `name` VARCHAR(160) NOT NULL; `lecturer_id` INTEGER FK to `users.id` NOT NULL. Deleting a lecturer with assigned courses is restricted.

### `enrollments`

`id` SERIAL PK; `student_id` INTEGER FK to `users.id` NOT NULL; `course_id` INTEGER FK to `courses.id` NOT NULL; `academic_year` VARCHAR(20) NOT NULL; `cat_mark` and `exam_mark` NUMERIC(5,2), nullable and checked from 0 to 100. The student/course/year tuple is unique.

### `timetable_slots`

`id` SERIAL PK; `course_id` INTEGER FK to `courses.id` NOT NULL; `day` VARCHAR(12) checked against the seven weekday names; `start_time` and `end_time` TIME NOT NULL, with end after start; `room` VARCHAR(80) NOT NULL.

### `attendance`

`id` SERIAL PK; `enrollment_id` INTEGER FK to `enrollments.id` NOT NULL; `session_date` DATE NOT NULL; `status` VARCHAR(12) checked against present/absent/excused. Each enrollment/date pair is unique.

### `registrations`

`id` SERIAL PK; `student_id` INTEGER FK to `users.id` NOT NULL; `academic_year` VARCHAR(20) NOT NULL; `year_of_study` INTEGER checked from 1 to 8; `status` VARCHAR(20) checked against pending/registered/rejected and defaults to registered; `registered_on` DATE defaults to the current date. Each student/year pair is unique.

### `clearances`

`id` SERIAL PK; `student_id` INTEGER FK to `users.id` NOT NULL; `department` VARCHAR(100) NOT NULL; `status` VARCHAR(20) checked against pending/cleared/rejected and defaults to pending. Each student/department pair is unique.

### `course_evaluations`

`id` SERIAL PK; `enrollment_id` INTEGER FK to `enrollments.id` and UK; `rating` INTEGER checked from 1 to 5; `comment` TEXT NOT NULL and defaults to an empty string.

### `practical_evaluations`

`id` SERIAL PK; `enrollment_id` INTEGER FK to `enrollments.id` NOT NULL; `session_date` DATE NOT NULL; `rating` INTEGER checked from 1 to 5; `comment` TEXT NOT NULL and defaults to an empty string.

### `permissions`

`id` SERIAL PK; `student_id` INTEGER FK to `users.id` NOT NULL; `reviewer_id` INTEGER FK to `users.id`, nullable; `reason` TEXT NOT NULL; `start_date` and `end_date` DATE NOT NULL, with end on or after start; `status` VARCHAR(20) checked against pending/approved/rejected and defaults to pending.

### `logbook_entries`

`id` SERIAL PK; `student_id` INTEGER FK to `users.id` NOT NULL; `supervisor_id` INTEGER FK to `users.id`, nullable; `entry_date` DATE NOT NULL; `activity` TEXT NOT NULL; `supervisor_comment` TEXT, nullable; `status` VARCHAR(20) checked against pending/approved/rejected and defaults to pending.

### `attachments`

`id` SERIAL PK; `logbook_entry_id` INTEGER FK to `logbook_entries.id` NOT NULL; `file_url` TEXT NOT NULL. The API stores a URL and does not upload the file.

### `items`

`id` SERIAL PK; `reporter_id` INTEGER FK to `users.id` NOT NULL; `title` VARCHAR(160) NOT NULL; `description` TEXT NOT NULL; `type` VARCHAR(10) checked against lost/found; `location` VARCHAR(160) NOT NULL; `status` VARCHAR(20) checked against open/returned and defaults to open; `created_at` TIMESTAMPTZ defaults to now.

### `claims`

`id` SERIAL PK; `item_id` INTEGER FK to `items.id` NOT NULL; `claimant_id` INTEGER FK to `users.id` NOT NULL; `proof` TEXT NOT NULL; `status` VARCHAR(20) checked against pending/approved/rejected and defaults to pending; `created_at` TIMESTAMPTZ defaults to now. The item/claimant pair is unique.

## Relationship details

- A lecturer can teach many courses. A course can contain many enrollments and have many timetable slots.
- A student can have many enrollments. Attendance belongs to an enrollment, so each attendance record refers to that student's course enrollment.
- Course evaluations are optional and one-per-enrollment. Practical evaluations can have multiple sessions for an enrollment.
- Students can request many registrations, clearances, and permissions. A permission may have no reviewer until a lecturer reviews it.
- A student writes logbook entries. A lecturer may supervise/review each entry; that supervisor link is optional. Each entry can have multiple attachments.
- A user can report many items. A found item can receive claims from users; each claim refers to one item and one claimant.

## Integrity rules and claim approval

Foreign keys connect child records to their parent users, courses, enrollments, items, or logbook entries. Status and range checks reject invalid values. Migration `002_claim_found_item_trigger.sql` adds a database trigger so claims can only reference items whose type is `found`. When an admin approves a claim, the API uses one transaction to approve that claim, mark the item returned, and reject its other pending claims.
