# SOUQLY

A marketplace that connects workshop owners, business owners and buyers. Workshop owners rent out idle machines by the hour. Business owners book machines (or post production requests and receive offers) to make products, then sell them through their own storefronts. Buyers order from those storefronts.

Cairo University, Faculty of Engineering, Computer Engineering Department. Introduction to Database Systems, SEM - Team 16, Fall 2026.

## Team

| Name | Sec | B.N |
|---|---|---|
| Hassan Ehab Abd El Samea | 1 | 91250964 |
| Hosny Ehab Ahmed | 1 | 91250227 |
| Rodina El Hassan Kilany | 1 | 91250269 |
| Mohamed Ahmed Abdelhamid | 2 | 91250602 |

## Repository layout

```
project documents/   Course requirements (DB_Project.pdf) and our ER report (phase2_t16.pdf)
spec/                Implementation specs (start with spec/00-overview.md)
database/            SQL: schema, stored procedures, seed data, report queries
app/server/          Express API
app/client/          React (Vite) web app
deliverables/        Final submission files (ID.txt, workload document, schema report)
```

## Running locally

Requires Node 20+ and PostgreSQL 16.

```
npm install
cp app/server/.env.example app/server/.env   # set DATABASE_URL
npm run db:reset                              # creates tables, procedures, seed data
npm run dev                                   # API :4000, web :5173
```

First admin: `admin@souqly.local` / `Admin@123` (change it after logging in).

## Project phases

| Phase | Deliverable | Weight | Status |
|---|---|---|---|
| Analysis | Project proposal | 5% | Done |
| Design | ER diagram report | 15% | Done (`project documents/phase2_t16.pdf`) |
| Design | Database schema report | 5% | To do (submitted with the final delivery) |
| Implementation | Database and GUI application | 75% | To do |

See [AGENTS.md](AGENTS.md) for the implementation requirements checklist.
