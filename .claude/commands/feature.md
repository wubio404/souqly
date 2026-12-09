---
description: Implement one feature by ID from spec/03-features.md (e.g. /feature W3)
argument-hint: <feature ID, e.g. B4 or W3>
---
Implement feature $ARGUMENTS.

1. Grep `spec/03-features.md` for `| $ARGUMENTS |`. Read only that row.
2. Read only the tables it touches in `spec/01-data-model.md`. If it names an SP, read that row in `spec/04-procedures-and-reports.md`.
3. Build SQL (if needed) → route → screen, following the folder AGENTS.md rules.
4. Verify with `npm run db:reset` and a real request or UI flow.
5. Tick it in `spec/06-milestones.md`. Report what changed in a few lines.

Do not read other specs unless blocked.
