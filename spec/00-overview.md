# 00 · Overview

## Goal
SOUQLY is a web marketplace with three kinds of users:
- **Workshop owners** rent out idle machines by the hour.
- **Business owners** rent those machines, or post requests and get offers, to make products. They sell the products in their own storefronts (brands).
- **Buyers** order from those storefronts.
- **Admins** moderate the platform.

This is a university DB course project (Cairo Univ., Team 16). Grading weights the database, the stored procedures and the reports most heavily, so the SQL comes first and the UI second.

Sources of truth: `project documents/DB_Project.pdf` (requirements), `phase2_t16.pdf` (our ER report) and `er_only_t16.pdf` (the ER diagram). These specs condense both. The ER diagram and report are the source of truth for schema and implementation; DB_Project.pdf only adds grading requirements.

## Hard requirements (graded)
| Area | Requirement |
|---|---|
| Users (5%) | 4 roles. Credentials live in the DB, nothing is hardcoded, and passwords are hashed. Sign up, log in, log out and change password. Only the first admin is seeded; admins create other admins in the app. |
| Functionality (50%) | Every per-role feature in `03-features.md`. **≥5 stored procedures/functions called by the app: ≥3 simple, ≥2 complex (multi-table).** No direct DB access after delivery, so the app must cover every operation. |
| Reports (10%) | Drawn in the GUI. **≥8 managerial** (min/max/avg/count/sum) and **≥3 detailed** (tables with GROUP BY and sorting). |
| GUI (10%) | Organised around operations, not tables. Show names, never IDs. Assume no DB knowledge. |
| Data | ≥20 meaningful rows in every major table. |
| Deliverables | `deliverables/`: ID.txt, workload document, schema report (corrected ER, then relational schema with PKs, FKs and constraints). |

## In scope
Everything listed per role in `03-features.md`, plus equipment recommendation for production requests (estimated hours and cost).

## Out of scope
Real payment gateway (payments are recorded, not charged), shipping integration, email, file uploads (use image URLs at most), real-time chat, i18n, mobile app.

## Spec index
1. `01-data-model.md`: tables, keys, constraints, ER-to-schema decisions
2. `02-auth-and-users.md`: auth, roles, admin bootstrap, bans and suspensions
3. `03-features.md`: per-role features mapped to API and screens
4. `04-procedures-and-reports.md`: stored procedures and reports
5. `05-architecture.md`: stack, layout, conventions
6. `06-milestones.md`: build order and status
