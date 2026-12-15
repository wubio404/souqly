# app/server/

- One router per area in `src/routes/` (`buyer`, `bo`, `wo`, `admin`, `catalog`, `reports`), mounted in `src/app.js`.
- Guard with `requireAuth` + `requireRole('<user_type>')` from `src/middleware/auth.js`. The current user is `req.user`.
- Validate every body/query with src/validate.js. Throw `HttpError(status, message, details?)` for expected failures; `errorHandler` maps HttpError and PG errors.
- SQL via `query()` or `tx()` from `src/db.js`, parameterised (`$1`). Multi-table writes: call a stored procedure or use `tx()`.
- Return names, not just IDs (join for display fields). JSON keys = column names.
- Express 5: async handlers may throw; no try/catch needed for errors.
