# AGENTS.md

SOUQLY: a marketplace for workshop owners, business owners and buyers. It is a DB course project on a PERN stack.

## Read first, in order
1. `spec/00-overview.md`: goal, graded requirements, scope
2. `spec/01-data-model.md`: tables and rules (DDL: `database/schema/`)
3. `spec/02-auth-and-users.md`
4. `spec/03-features.md`: per-role features (IDs such as B4 and W6)
5. `spec/04-procedures-and-reports.md`
6. `spec/05-architecture.md`: layout and conventions
7. `spec/06-milestones.md`: **do the next unchecked milestone**

Original PDFs live in `project documents/` (`er_only_t16.pdf` is the zoomable ER). Check them only when a spec is unclear.

## Workflow
1. Pick the next unchecked item in `06-milestones.md`.
2. Write SQL first (schema change, procedure), then the route, then the screen.
3. Run `npm run db:reset` and exercise the feature through the UI or API.
4. Tick the milestone. Update the spec if the design changed.

## Rules
- **Be concise**: in code, comments, commits and docs. No filler, no speculative abstractions.
- The ER (`project documents/er_only_t16.pdf`) and our ER report (`phase2_t16.pdf`) are the source of truth for schema and behaviour. Do not deviate; if something seems missing, ask.
- Raw parameterised SQL only. No ORM.
- Multi-table writes go in a stored procedure or a transaction.
- The UI is organised around operations: show names, never IDs. Users know nothing about databases.
- No hardcoded credentials. Secrets go in `app/server/.env`, never committed.
- SQL scripts must be re-runnable (`db:reset` drops and recreates the schema).
- Do not add AI tools or agents as contributors or co-authors in commits, docs or deliverables.

## Commands
```
npm install            # from the repo root (workspaces)
npm run db:reset       # rebuild the schema, procedures, reports and seed
npm run dev            # server :4000 and client :5173
```
First admin: `admin@souqly.local` / `Admin@123`. Change the password after the first login.
