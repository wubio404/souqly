# 04 · Stored Procedures & Reports

Files go in `database/procedures/*.sql` and `database/reports/*.sql`. Use `CREATE OR REPLACE`. The app calls them with `SELECT * FROM fn(...)` or `CALL sp(...)`. Write the logic in the DB. JS only validates input and maps errors. Raise errors with `RAISE EXCEPTION ... USING ERRCODE = 'P0001'` and a human-readable message; the API returns it as 400.

## Procedures (≥3 simple, ≥2 complex)
| Name | Type | Tables | Does |
|---|---|---|---|
| `sp_upsert_product` | simple | products | Insert or update a product owned by the caller's storefront |
| `sp_cancel_order` | simple | product_orders, order_items, products, payments | Checks status, sets `cancelled`, restores stock, refunds the payment |
| `sp_respond_booking` | simple | bookings, availability_slots | A workshop owner accepts or rejects a pending booking; rejecting frees its slots |
| `sp_place_order` | **complex** | buyers, products, storefronts, product_orders, order_items, payments | Takes items as jsonb `[{pid, qty}]`. Locks product rows, checks stock and listing, snapshots prices, totals, inserts the order, items and payment, decrements stock, and returns `order_id` |
| `fn_recommend_equipment` | **complex** | equipment, equipment_capabilities, capabilities, equipment_types, workshops, availability_slots, reviews | Takes (capability_id, quantity, max_budget_per_hour, desired_start, desired_end). Returns equipment with `est_hours = quantity / units_per_hour`, `est_cost = est_hours × renting_price_per_hour`, free hours in the window and average rating, within the hourly budget, ordered by cost |
| `sp_book_equipment` | **complex** | equipment, availability_slots, bookings, payments | Validates that contiguous available slots cover [start, end), creates a pending booking (price_per_hour comes from the equipment or the offer) and its payment, and marks the slots booked |
| `sp_accept_offer` | **complex** | offers, requests, bookings, availability_slots, payments | Accepts the offer, books its slots at `proposed_price_per_hour` (through `sp_book_equipment`), rejects sibling offers and fulfils the request |

## Managerial reports (≥8, numeric stats)
Each is a `rpt_*` SQL function in `database/reports/managerial.sql` and is drawn as cards or charts.
1. Users by role, plus new signups in the last 30 days
2. Orders: count, total revenue, and min/max/avg order value
3. Product price min/max/avg per product type
4. Bookings: count by status, average duration in hours, average booking value
5. Renting price per hour min/max/avg per equipment type
6. Average rating per review kind, plus review count
7. Platform utilisation: booked slot hours ÷ published slot hours
8. Complaints: open/resolved/dismissed counts and average age of the open ones in days (the ER has no resolved-at time, so resolution time is not available)
9. Offers: average offers per request, acceptance rate, average proposed price vs. max budget per hour

## Detailed reports (≥3, tables with GROUP BY and ORDER BY)
Each is a `rpt_*` function in `database/reports/detailed.sql` and is shown as a sortable table with filters.
1. **Top storefronts**: brand, owner, orders, units sold, revenue, avg rating (GROUP BY storefront, sorted by revenue)
2. **Equipment performance**: equipment, workshop, type, bookings, hours rented, revenue, avg rating (GROUP BY equipment)
3. **Business owner trust**: name, bookings, completed, cancelled, complaints, avg rating, trust score (GROUP BY business owner)
4. **Monthly sales**: month × storefront → orders and revenue

Role-scoped versions (O10, W12) reuse these functions with an optional `p_owner_id` (NULL means platform-wide).
