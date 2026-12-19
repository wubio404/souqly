# Handoff for C2 — 2026-12-19

Deadline: **Sun 2026-12-20, 12:00**. Discussions run Sun–Tue, with cameras on.

## State
- Branch `backend`. Today's changes are **not committed** yet (see "Changed today").
- `npm run db:reset` runs clean: schema, 7 procedures, 14 reports and the demo seed.
- `node app/server/scripts/e2e.mjs`: **258/258 API checks pass**. It covers every role's flows and edge cases: auth, bans/suspensions, admin, orders, bookings, requests/offers, complaints, reviews, reports and malformed input.
- Every UI page was opened for every role (admin, BO, WO, buyer): all render with data and no console errors.

## Running it locally
```
pg_ctl -D "C:/Users/Mohamed Ahmed/scoop/apps/postgresql/current/data" -l "C:/Users/Mohamed Ahmed/scoop/apps/postgresql/current/logfile.log" start
npm run db:reset
npm run dev            # server :4000, client :5173
```
Logins: `admin@souqly.local` / `Admin@123`. Every `@souqly.demo` account uses `Demo@123` (e.g. buyer `ahmed.mohamed`, BO `omar.hassan`, WO `mahmoud.fathy`).
**The e2e script adds test rows.** Run `npm run db:reset` again before any demo.

## Changed today
- **Forms:** nullable DB columns are labelled "(optional)" (phone, descriptions, photos, weight, unit, offer message, review comment, complaint action and note). NOT NULL pickers now have `required`.
- **Product category** is optional, since `products.type` is nullable. Click a selected pill to clear it.
- **Bug fix** (`routes/buyer.js`): a buyer could review an order that wasn't delivered, or even another buyer's order. Now 404 if it isn't theirs, 400 if it isn't delivered.
- **Bug fix** (`validate.js`): requests could be posted for past dates. Now the start must be in the future.
- **Reports:** column headers show friendly names ("Product", "Workshop", not "PNAME", "WNAME").
- **New: admin "Machine types & jobs" page** (`pages/admin/Catalog.jsx`, routes in `routes/admin.js`). Add, rename and delete machine types (with a default photo) and jobs. Deleting is blocked while machines or requests use the row.
- **New: edit request** (BO, My requests → Edit request; open requests only). **Edit offer** (WO, My offers → Edit; pending only, window re-checked against free slots).
- **New: edit or delete your own rating** in all three places (buyer order, BO booking, WO booking). Shared routes are in `routes/reviews.js`.
- `spec/07-api-contract.md` and `spec/06-milestones.md` are updated.

## Requirement checklist
| Requirement | Status |
|---|---|
| ≥5 procedures (≥3 simple, ≥2 complex) | ✅ 7, all called by the app (3 simple, 4 complex) |
| ≥8 managerial, ≥3 detailed reports in the GUI | ✅ 9 + 5 |
| Admin creates admins | ✅ |
| Users never type IDs | ✅ |
| Schema mapping report (5%) | ❌ **missing**: `deliverables/` has only `ID.txt` |
| Workload document | ❌ missing |
| Every table editable through the GUI | ✅ machine types and jobs now managed by admin |
| Edit operations, not just add/delete | ✅ requests, offers, reviews now editable |

## Gaps, in priority order
1. **Schema mapping report.** Use the course notation and include every required section, including the modified ER. Put it in `deliverables/`.
2. **Workload document.**
3. **Seed brands use real trademarks** (Nike, Zara, Ikea, Lego World). Rename them in `database/seed/020_demo.sql` before the discussion.
4. **Fewer than 20 rows** in `workshops` (10), `storefronts` (12), `equipment_types` (12) and `admins` (3). Everything else is ≥20. Add rows if the TA counts these as major tables.

## Notes
- Publishing slots for past dates returns `created: 0` (no error). Expected behaviour.
- Admins see Suspend/Ban buttons on their own row. The API refuses it, so it's harmless.
