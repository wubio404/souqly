# database/

- Column names = ER attribute names in snake_case. Check `spec/01-data-model.md` before adding or renaming anything.
- Files run in name order per folder: `schema` → `procedures` → `reports` → `seed`. Use `CREATE OR REPLACE` for functions, procedures and views.
- Procedures raise user-facing errors with `RAISE EXCEPTION '...' USING ERRCODE = 'P0001'`. The API shows the message as-is.
- Derived ER attributes live in views (`schema/002_views.sql`), never as stored columns.
- Seed data must be realistic (Egyptian names, cities, brands), ≥20 rows in major tables.
- Verify with `npm run db:reset`.
