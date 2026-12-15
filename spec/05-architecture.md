# 05 · Architecture

## Stack (PERN)
- **PostgreSQL 16**: raw SQL. No ORM, because the grade depends on our SQL.
- **Express 5** (Node 20+, ESM, plain JS): `pg`, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `dotenv`.
- **React 18 + Vite + React Router**: plain CSS with tokens in `src/styles.css`. No UI kit.
- npm workspaces at the repo root.

## Layout
```
database/
  schema/       001_schema.sql (tables), 002_views.sql
  procedures/   one file per procedure or function
  reports/      managerial.sql, detailed.sql: `rpt_*` functions, called as SELECT * FROM rpt_x(...)
  seed/         000_bootstrap_admin.sql, 010_reference.sql, 020_demo.sql
app/server/
  src/index.js            app bootstrap
  src/validate.js         plain-JS request validation helpers
  src/db.js               pg Pool, query(), tx(fn)
  src/middleware/         auth.js (requireAuth, requireRole), error.js
  src/routes/<area>.js    auth, catalog, buyer, bo, wo, admin, reports
  scripts/db.js           `npm run db:reset` runs schema → procedures → seed in file order
app/client/
  src/api.js              fetch wrapper (credentials: 'include')
  src/auth.jsx            AuthContext, <RequireRole>
  src/pages/<role>/...    one folder per role
  src/components/         shared UI (Layout, Table, StatCard, Form fields)
```

## Conventions
- Parameterised SQL only (`$1`). Never build SQL by concatenating strings.
- Multi-step writes go in a stored procedure or `tx()`.
- Routes are thin: validate with `src/validate.js`, call SQL, return JSON. No business logic in React.
- API JSON uses snake_case, matching the columns.
- Errors are `{ error }`. Map PG unique violations (23505) to 409, `P0001` to 400 and FK violations (23503) to 400.
- Config lives in `app/server/.env` (git-ignored). Copy it from `.env.example`.
- Dev: `npm run dev` starts the server on :4000 and Vite on :5173, with `/api` proxied to the server.
- Keep code and docs concise: no boilerplate comments and no speculative abstractions.
