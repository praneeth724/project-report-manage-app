# TeamPulse — ER Diagram

Database design for the Weekly Report Generator & Team Dashboard (MySQL + Prisma).

## Entity Relationship Diagram (Mermaid — renders on GitHub)

```mermaid
erDiagram
    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password
        enum role "MEMBER | MANAGER"
        datetime createdAt
        datetime updatedAt
    }

    PROJECTS {
        int id PK
        varchar name UK
        varchar description "nullable"
        varchar color
        datetime createdAt
        datetime updatedAt
    }

    PROJECT_MEMBERS {
        int userId PK,FK
        int projectId PK,FK
        datetime assignedAt
    }

    REPORTS {
        int id PK
        int userId FK
        int projectId FK
        date weekStart "Monday - unique per user"
        date weekEnd "Sunday"
        text tasksCompleted "one task per line"
        text tasksPlanned "one task per line"
        text blockers "nullable"
        float hoursWorked "nullable"
        text notes "nullable"
        enum status "DRAFT | SUBMITTED"
        datetime submittedAt "nullable"
        datetime createdAt
        datetime updatedAt
    }

    USERS ||--o{ REPORTS : "writes (1 per week)"
    PROJECTS ||--o{ REPORTS : "is tagged on"
    USERS ||--o{ PROJECT_MEMBERS : "is assigned via"
    PROJECTS ||--o{ PROJECT_MEMBERS : "assigns members via"
```

## Relationships explained

| Relationship | Cardinality | Notes |
|---|---|---|
| User → Report | 1 : N | A user writes many reports. `@@unique(userId, weekStart)` enforces **one report per user per week**, keeping reports comparable across the team. Deleting a user cascades to their reports. |
| Project → Report | 1 : N | Every report is tagged with exactly one project/category. Deletion is **restricted** while reports reference the project (the API returns a friendly 409). |
| User ↔ Project | M : N | Optional assignment feature, modeled with the `project_members` join table (composite PK `userId + projectId`). |

## Design decisions

- **Role is an enum on `users`** (`MEMBER`, `MANAGER`) rather than a separate roles table — the assignment defines exactly two roles, so this keeps queries simple while remaining easy to extend.
- **Fixed report structure**: all report fields are fixed columns (not a dynamic key/value schema), which guarantees every member submits the same fields in the same order.
- **Submission status is derived, not stored**: `SUBMITTED / PENDING / LATE` is computed from `status`, `submittedAt` and the week's deadline (Sunday 23:59). Storing only facts avoids stale state.
- **`weekStart` is normalized server-side** to the Monday of the selected week, making the unique constraint and dashboard grouping reliable.
- **Tasks are stored as newline-separated text** — simple for members to type, and the API counts non-empty lines to power the "tasks completed" trend chart.

## dbdiagram.io source (for a shareable diagram link)

Paste this into <https://dbdiagram.io/d> and use *Share* to generate the diagram link for submission:

```dbml
Enum role {
  MEMBER
  MANAGER
}

Enum report_status {
  DRAFT
  SUBMITTED
}

Table users {
  id int [pk, increment]
  name varchar(80) [not null]
  email varchar(120) [not null, unique]
  password varchar(100) [not null]
  role role [not null, default: 'MEMBER']
  createdAt datetime [not null]
  updatedAt datetime [not null]
}

Table projects {
  id int [pk, increment]
  name varchar(60) [not null, unique]
  description varchar(500)
  color varchar(9) [not null, default: '#6366f1']
  createdAt datetime [not null]
  updatedAt datetime [not null]
}

Table project_members {
  userId int [not null]
  projectId int [not null]
  assignedAt datetime [not null]

  indexes {
    (userId, projectId) [pk]
  }
}

Table reports {
  id int [pk, increment]
  userId int [not null]
  projectId int [not null]
  weekStart date [not null, note: 'Monday of the reported week']
  weekEnd date [not null, note: 'Sunday of the reported week']
  tasksCompleted text [not null, note: 'one task per line']
  tasksPlanned text [not null, note: 'one task per line']
  blockers text
  hoursWorked float
  notes text
  status report_status [not null, default: 'DRAFT']
  submittedAt datetime
  createdAt datetime [not null]
  updatedAt datetime [not null]

  indexes {
    (userId, weekStart) [unique, note: 'one report per user per week']
    weekStart
    projectId
  }
}

Ref: reports.userId > users.id [delete: cascade]
Ref: reports.projectId > projects.id [delete: restrict]
Ref: project_members.userId > users.id [delete: cascade]
Ref: project_members.projectId > projects.id [delete: cascade]
```
