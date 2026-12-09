# Notes for anyone (human or AI) implementing SOUQLY

Read both PDFs in `project documents/` first:
- `DB_Project.pdf`: the course requirements and grading.
- `phase2_t16.pdf`: our ER report (users, functionalities, entities, relationships, assumptions). It is the source of truth for the design.

## Hard requirements from the grading criteria
- Relational database engine (SQL Server or MySQL, for example) plus a GUI application (desktop, web or mobile).
- Users: buyer, business owner, workshop owner, admin. Every user has a username and password stored in a DB table, with no hardcoded passwords. Sign up, log in, log out and change password are required. Only the first admin is inserted manually, and admins create other admins from the app. Store hashed passwords.
- At least 5 stored procedures used by the app: 3 simple and 2 complex (joining many tables).
- Reports drawn in the GUI (not in files): at least 8 managerial reports (min, max, avg and similar statistics) and at least 3 detailed reports (tables with group-by and sorting).
- After delivery, all database access goes through the app, so the functionalities must cover every operation.
- GUI is operation-oriented, not table-oriented. Show names, never IDs.
- Seed data: at least 20 meaningful rows in each major table.

## Where things go
- `database/schema/`: CREATE TABLE scripts, in dependency order.
- `database/procedures/`: stored procedures.
- `database/seed/`: sample data.
- `database/reports/`: report queries and views.
- `app/`: application source.
- `deliverables/`: `ID.txt`, the workload document (which member did what) and the schema report (corrected ER, then relational schema with PKs, FKs and constraints).

## Conventions
- Never commit secrets. Keep connection strings in a local, git-ignored config (for example `.env` or `appsettings.Development.json`) and commit an `.example` copy.
- Keep SQL scripts re-runnable (drop and create, or `IF NOT EXISTS`).
