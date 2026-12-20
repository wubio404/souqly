# 06 · Milestones

Work top to bottom. Tick each box only after it runs end to end.

## M0 · Baseline
- [x] Specs and AGENTS.md
- [x] Full schema, views, `db:reset` script
- [x] Bootstrap admin and reference seed (equipment types, capabilities)
- [x] Server skeleton: db pool, error mapping, auth (signup/login/logout/me/change-password), role guard
- [x] Admin: create admin, ban/suspend user
- [x] Client skeleton: login, signup (role-specific extras), change password, role-based shell and nav
- [x] Procedures: `sp_place_order`, `sp_cancel_order`, `fn_recommend_equipment`, `sp_book_equipment` (written, not yet wired to the API)

## M1 · Workshop owner supply side
- [x] W2 workshops, W3 equipment, W4 capabilities, W5 publish availability
- [x] Public equipment explorer (O3)

## M2 · Business owner storefront and buyer commerce
- [x] O2 storefronts and products (`sp_upsert_product`)
- [x] Catalog: brands and products (B2, B3)
- [x] Cart and checkout (B4, `sp_place_order`), order history (B5), cancel (B6)
- [x] O9 fulfil orders (ship, deliver), B7 rate order

## M3 · Booking flow
- [x] O4 book equipment (`sp_book_equipment`), W6 accept/reject (`sp_respond_booking`, with trust score)
- [x] O7 my bookings and cancel, W8 active bookings and complete, W9 history (Rental history tab: per-machine booking history; machines open from each workshop)
- [x] O8 and W10 reviews, W11 complaints

## M4 · Requests and offers
- [x] O5 requests (both kinds) and recommendations (`fn_recommend_equipment`)
- [x] W7 offers, O6 accept (`sp_accept_offer`) or reject

## M5 · Admin and reports
- [x] A3 user management UI, A4 complaints, A5 moderation
- [x] Admin manages machine types and jobs; edit for requests, offers and reviews
- [x] 9 managerial and 4 detailed reports (API and UI), role-scoped O10 and W12

## M6 · Data and delivery
- [ ] `020_demo.sql`: ≥20 meaningful rows in every major table (Egyptian names, cities and brands)
- [ ] Schema report (corrected ER and relational schema) in `deliverables/`
- [ ] Workload document and ID.txt
- [ ] Demo walkthrough script
