# AGENTS.md

SOUQLY: a marketplace for workshop owners, business owners and buyers. It is a DB course project on a PERN stack.

## Read only what the task needs
Do not read every spec. Pick by task:

| Task | Read |
|---|---|
| A feature (ID like B4, O5, W6, A3) | its row in `spec/03-features.md` (grep the ID), the tables it touches in `spec/01-data-model.md` |
| Schema or SQL change | `spec/01-data-model.md`, `database/schema/001_schema.sql` |
| Stored procedure or report | `spec/04-procedures-and-reports.md` |
| Auth, users, admin | `spec/02-auth-and-users.md` |
| New file or folder | `spec/05-architecture.md` |
| API endpoints, request and response shapes | `spec/07-api-contract.md` |
| "What's next?" | `spec/06-milestones.md` |
| Grading or scope questions | `spec/00-overview.md` |

Folder rules load automatically from `database/`, `app/server/` and `app/client/` (`AGENTS.md` / `CLAUDE.md` there). Open the PDFs in `project documents/` only when a spec is unclear (`er_only_t16.pdf` is the ER).

## Workflow
1. SQL first (schema, procedure), then the route, then the screen.
2. Run `npm run db:reset` and exercise the feature through the API or UI.
3. Tick the item in `spec/06-milestones.md`. Update the spec if the design changed.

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
