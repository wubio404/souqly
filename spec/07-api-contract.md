# 07 · API Contract

The client in `app/client` is built against this file. The server must match it exactly.

## Conventions
- Base path `/api`. JSON in and out, snake_case keys (column names).
- Session cookie `token` (see `02`). Every route needs a login except `/api/auth/*` and `/api/catalog/*`.
- Role guard per prefix: `/buyer` buyer, `/bo` business_owner, `/wo` workshop_owner, `/admin` admin.
- Errors: `{ error, details? }` with 400, 401, 403, 404 or 409. The client shows `error` as-is, so write it for end users.
- `204` means no body. `201` returns the new id.
- Money and ratings are numbers. Timestamps are ISO strings. `ratings` are 1–5 and may be `null` when nothing is rated.
- `:id` params are ids the client got from an earlier list. The UI never shows them.
- Display fields (names, brands, models) are joined in; the client never resolves ids itself.

## Auth `/api/auth` (done)
| Method | Path | Body | Returns |
|---|---|---|---|
| POST | /signup | see `02` | 201 user |
| POST | /login | email, password | user |
| POST | /logout | | 204 |
| GET | /me | | `{user_id, email, fname, lname, phone_number, user_type, account_status, suspended_until}` |
| POST | /change-password | current_password, new_password | 204 |

## Catalog `/api/catalog` (public)
| Method | Path | Query / Body | Returns |
|---|---|---|---|
| GET | /product-types | | `["Mugs", ...]` distinct types of listed products |
| GET | /brands | q?, type? | `[{store_id, brand_name, description, owner_name, avg_rating, reviews, available_products}]` brands with ≥1 listed product; q matches brand name, type matches a product type |
| GET | /brands/:id | | `{store_id, brand_name, description, owner_name, avg_rating, products: [{pid, pname, type, weight, description, price, stock_qty}]}` listed products only |
| GET | /equipment-types | | `[{type_id, type_name}]` |
| GET | /capabilities | | `[{capability_id, operation, material}]` |
| GET | /equipment | type_id?, capability_id?, city?, max_price? | `[{eid, model, type_name, condition, renting_price_per_hour, minimum_time_slot, wname, city, workshop_owner_name, avg_rating, capabilities}]` listed, operational, owner active. `capabilities` is a display string, e.g. `"Laser Cutting · Acrylic (20/h), Laser Engraving · Wood (15/h)"` |
| GET | /equipment/:id | | `{eid, model, description, type_name, condition, renting_price_per_hour, minimum_time_slot, wname, street, city, governorate, open_time, close_time, working_days, workshop_owner_name, avg_rating, capabilities: [{operation, material, units_per_hour}], slots: [{start_time, end_time}]}` slots are available, in the future, sorted by start |

## Buyer `/api/buyer`
| Method | Path | Body | Returns |
|---|---|---|---|
| GET | /profile | | `{fname, lname, phone_number, street, city, governorate}` |
| PUT | /profile | phone_number?, street, city, governorate | 204 |
| POST | /orders | `{items: [{pid, qty}], method: card\|cash\|wallet}` | 201 `{order_id}`. SP `sp_place_order` |
| GET | /orders | | `[{order_id, order_date, status, total_price, brands, item_count, rated}]` newest first; `brands` is a comma list |
| GET | /orders/:id | | `{order_id, order_date, status, delivered_at, total_price, method, payment_status, items: [{pname, brand_name, qty, unit_price}], review: {rating, comment} \| null}` |
| POST | /orders/:id/cancel | | 204. SP `sp_cancel_order` |
| POST | /orders/:id/review | rating, comment? | 201. Only when delivered, once (409) |
| PUT / DELETE | /orders/:id/review | rating, comment? | 204. Edit or delete my own rating |

## Business owner `/api/bo`
| Method | Path | Body / Query | Returns |
|---|---|---|---|
| GET | /storefronts | | `[{store_id, brand_name, description, listed_products, available_products, out_of_stock_products, total_orders}]` |
| POST | /storefronts | brand_name, description? | 201 `{store_id}` |
| PUT | /storefronts/:id | brand_name, description? | 204 |
| DELETE | /storefronts/:id | | 204. 400 if it is the owner's last storefront or has orders |
| GET | /storefronts/:id/products | | `{brand_name, products: [{pid, pname, type, weight, description, price, stock_qty, is_listed}]}` |
| PUT | /products | pid? (omit to add), store_id, pname, type?, weight?, description?, price, stock_qty | `{pid}`. SP `sp_upsert_product` |
| PATCH | /products/:id | is_listed | 204 |
| GET | /orders | status? | `[{order_id, order_date, status, buyer_name, buyer_phone, street, city, governorate, items, my_total}]` orders containing my products; `items` is a display string, e.g. `"2 × Mug (Clay & Co)"` |
| PATCH | /orders/:id/status | status: shipped\|delivered | 204. shipped from pending/paid, delivered from shipped (sets delivered_at) |
| POST | /bookings | eid, start_time, end_time, method | 201 `{booking_id}`. SP `sp_book_equipment` |
| GET | /bookings | | `[{booking_id, model, type_name, wname, city, workshop_owner_name, workshop_owner_phone, start_time, end_time, duration, total_price, status, payment_status, reviewed}]` newest first |
| POST | /bookings/:id/cancel | | 204. Only pending/accepted; frees slots, refunds payment |
| POST | /bookings/:id/review | rating, comment? | 201. Equipment review; only completed, once (409) |
| PUT / DELETE | /bookings/:id/review | rating, comment? | 204. Edit or delete my own rating (`my_rating`, `my_comment` in GET /bookings) |
| GET | /recommendations | capability_id, quantity, max_budget_per_hour?, desired_start, desired_end | rows of `fn_recommend_equipment`: `[{eid, model, type_name, wname, city, renting_price_per_hour, units_per_hour, est_hours, est_cost, free_hours, avg_rating}]` |
| POST | /requests | request_purpose: equipment\|production, type_id?, equipment_name?, capability_id?, quantity?, unit?, max_budget_per_hour?, description?, desired_start, desired_end | 201 `{request_id}` |
| GET | /requests | | `[{request_id, request_purpose, type_name, capability, equipment_name, quantity, unit, max_budget_per_hour, desired_start, desired_end, status, created_at, pending_offers, total_offers}]` `capability` is `"operation · material"` or null |
| POST | /requests/:id/close | | 204. Open only; rejects its pending offers |
| PUT | /requests/:id | same as POST | 204. Open requests only |
| GET | /requests/:id/offers | | `[{offer_id, model, type_name, wname, city, workshop_owner_name, workshop_owner_rating, proposed_start, proposed_end, proposed_price_per_hour, total_price, message, status}]` |
| POST | /offers/:id/accept | method | `{booking_id}`. SP `sp_accept_offer` |
| POST | /offers/:id/reject | | 204 |

## Workshop owner `/api/wo`
| Method | Path | Body / Query | Returns |
|---|---|---|---|
| GET | /workshops | | `[{workshop_id, wname, street, city, governorate, open_time, close_time, working_days, total_equipment, available_equipment, rented_equipment, in_maintenance_equipment, completed_bookings, pending_requests}]` |
| POST | /workshops | wname, street, city, governorate, open_time, close_time, working_days | 201 `{workshop_id}` |
| PUT | /workshops/:id | same | 204 |
| DELETE | /workshops/:id | | 204. 400 if last workshop or it has bookings |
| GET | /rental-history | | every machine of mine: `[{eid, model, status, type_name, workshop_id, wname, image_url, avg_rating, bookings: [{booking_id, business_owner_name, business_owner_phone, trust_score, start_time, end_time, duration, total_price, status, payment_status, rated_by_owner, reviewed, complained, complaint_status}]}]`, bookings newest first |
| GET | /equipment | | `[{eid, workshop_id, wname, type_id, type_name, model, description, condition, renting_price_per_hour, minimum_time_slot, operational_status, avg_rating, capabilities: [{capability_id, operation, material, units_per_hour}]}]` listed only |
| POST | /equipment | workshop_id, type_id, model, description?, condition, renting_price_per_hour, minimum_time_slot, operational_status | 201 `{eid}` |
| PUT | /equipment/:id | same | 204 |
| DELETE | /equipment/:id | | 204. Soft delete (`status = removed`); 400 if it has pending/accepted bookings |
| PUT | /equipment/:id/capabilities/:capability_id | units_per_hour | 204 (insert or update) |
| DELETE | /equipment/:id/capabilities/:capability_id | | 204 |
| GET | /equipment/:id/slots | | `[{slot_id, start_time, end_time, status, booked_by}]` future slots; `booked_by` is the business owner's name or null |
| POST | /equipment/:id/slots | from_date, to_date (YYYY-MM-DD), start_time, end_time (HH:MM) | 201 `{created}`. Each day in range, split into `minimum_time_slot` blocks; existing starts skipped |
| DELETE | /slots/:id | | 204. Available slots only |
| GET | /bookings | | `[{booking_id, model, wname, business_owner_name, business_owner_email, business_owner_phone, trust_score, start_time, end_time, duration, total_price, status, from_offer, reviewed, complained}]` |
| POST | /bookings/:id/respond | decision: accepted\|rejected | 204. SP `sp_respond_booking` |
| POST | /bookings/:id/complete | | 204. Accepted only |
| POST | /bookings/:id/review | rating, comment? | 201. Business owner review; completed only, once (409) |
| PUT / DELETE | /bookings/:id/review | rating, comment? | 204. Edit or delete my own rating |
| POST | /bookings/:id/complaint | type, description | 201. Completed only, once (409) |
| GET | /requests | | `[{request_id, request_purpose, type_name, capability, equipment_name, description, quantity, unit, max_budget_per_hour, desired_start, desired_end, business_owner_name, trust_score, my_offer_status, equipment: [{eid, model}]}]` open requests matching my listed equipment by type (equipment) or capability (production); `equipment` lists my matching machines |
| POST | /offers | request_id, eid, proposed_start, proposed_end, proposed_price_per_hour, message? | 201 `{offer_id}`. The window must match published available slots, or accepting fails |
| GET | /offers | | `[{offer_id, request_title, business_owner_name, model, proposed_start, proposed_end, proposed_price_per_hour, status}]` |
| POST | /offers/:id/withdraw | | 204. Pending only |
| PUT | /offers/:id | proposed_start, proposed_end, proposed_price_per_hour, message? | 204. Pending offers on open requests; window must match free slots |

## Admin `/api/admin`
| Method | Path | Body / Query | Returns |
|---|---|---|---|
| POST | /admins | email, password, fname, lname, phone_number? | 201 (done) |
| GET | /users | q?, user_type? | (done) |
| PATCH | /users/:id/status | account_status, suspended_until? | 204 (done) |
| GET | /complaints | status? | `[{complaint_id, type, description, filed_at, status, action_taken, resolution_note, filed_by, business_owner_name, business_owner_status, model, start_time, end_time, handled_by}]` |
| PATCH | /complaints/:id | status: resolved\|dismissed, action_taken?, resolution_note?, suspend_until? | 204. Sets admin_id. `suspend_until` also suspends the business owner (one transaction) |
| GET | /products | q? | `[{pid, pname, type, brand_name, owner_name, price, stock_qty, is_listed}]` |
| PATCH | /products/:id | is_listed | 204 |
| GET | /equipment | q? | `[{eid, model, type_name, wname, city, owner_name, renting_price_per_hour, operational_status, status}]` |
| PATCH | /equipment/:id | status: listed\|removed | 204 |
| GET | /equipment-types | | `[{type_id, type_name, default_image_url, machines, uses}]` |
| POST / PUT | /equipment-types(/:id) | type_name, default_image_url? | 201 `{type_id}` / 204. 409 on duplicate name |
| DELETE | /equipment-types/:id | | 204. 400 while machines or requests use it |
| GET | /capabilities | | `[{capability_id, operation, material, machines, uses}]` |
| POST / PUT | /capabilities(/:id) | operation, material | 201 `{capability_id}` / 204. 409 on duplicate |
| DELETE | /capabilities/:id | | 204. 400 while machines or requests use it |

## Reports `/api/reports/:name`
Returns an array of rows from the matching `rpt_*` function. Rows hold display columns only (no ids); the client labels columns from the keys (`avg_rating` → "avg rating"). Admins get platform-wide data. Business and workshop owners get data scoped to their own storefronts or equipment (`p_owner_id`). Any other name or role is 403.

| Name | Kind | Roles | Columns |
|---|---|---|---|
| users-by-role | managerial | admin | user_type, users, new_last_30_days |
| orders | managerial | admin | orders, revenue, min_order, max_order, avg_order |
| product-prices | managerial | admin | type, products, min_price, max_price, avg_price |
| bookings | managerial | admin | status, bookings, avg_hours, avg_value |
| equipment-prices | managerial | admin | type_name, equipment, min_rate, max_rate, avg_rate |
| ratings | managerial | admin | kind, reviews, avg_rating |
| utilisation | managerial | admin, workshop_owner | published_hours, booked_hours, utilisation_pct |
| complaints | managerial | admin | open, resolved, dismissed, avg_open_days |
| offers | managerial | admin | requests, offers, avg_offers_per_request, acceptance_rate_pct, avg_proposed_price, avg_max_budget |
| top-storefronts | detailed | admin, business_owner | brand_name, owner_name, orders, units_sold, revenue, avg_rating |
| equipment-performance | detailed | admin, workshop_owner | model, wname, type_name, bookings, hours_rented, revenue, avg_rating |
| business-owner-trust | detailed | admin | name, bookings, completed, cancelled, complaints, avg_rating, trust_score |
| monthly-sales | detailed | admin, business_owner | month, brand_name, orders, revenue |
| top-products | detailed | business_owner | pname, brand_name, units_sold, revenue |
