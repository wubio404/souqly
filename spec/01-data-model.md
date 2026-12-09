# 01 · Data Model

PostgreSQL 16. The ER source of truth is `project documents/er_only_t16.pdf`. The DDL in `database/schema/001_schema.sql` maps it, and that file wins over this one. **Column names are the ER attribute names in snake_case** (Fname → `fname`, RentingPricePerHour → `renting_price_per_hour`, PID → `pid`). Table names are plural.

## ER → schema decisions
- **User** (disjoint, total) maps to `users` plus one table per subtype (`buyers`, `business_owners`, `workshop_owners`, `admins`), each keyed by `user_id`. `users.user_type` is the discriminator. **Email is the login.** The ER has no username, so email serves as one.
- **Payment** (Order_Payment | Booking_Payment) and **Review** (Product | Equipment | BusinessOwner) are subtypes with no attributes of their own. Each maps to a single table with a `kind` discriminator and CHECKs. In `reviews`, `reviewer_id` maps *Writes*, and `order_id` or `booking_id` maps *Rated_By*.
- **Composite attributes** are flattened: Name → `fname`, `lname`; Address → `street`, `city`, `governorate`; Working_hrs → `open_time`, `close_time`, `working_days`.
- **Derived attributes** (dashed in the ER) are never stored. They come from views (see below).
- **Soft delete:** `equipment.status` is `listed` or `removed`, and `products.is_listed`, so history and reports survive.
- **Availability:** an owner publishes slots of `minimum_time_slot` minutes. *Occupies* is `availability_slots.booking_id`, with `status` set to `booked`. Cancelling sets the slot back to `available`, with booking_id NULL (ER assumption 6).
- **Requests:** `request_purpose` is `equipment` (needs `type_id` via *Classifies*) or `production` (needs `capability_id` via *Requires*, plus `quantity`).
- **Not in the ER, added for the app:** `created_at` on users, storefronts and products, and `products.is_listed`.

## Tables (PK **bold**, FK →)
| Table | Columns |
|---|---|
| users | **user_id**, email UQ, password_hash, fname, lname, phone_number, user_type, account_status(active\|suspended\|banned), suspended_until |
| buyers | **user_id**→users, street, city, governorate (also the delivery address, ER assumption 8) |
| business_owners / workshop_owners | **user_id**→users |
| admins | **user_id**→users, created_by→admins (*Creates*; NULL only for the first admin) |
| storefronts | **store_id**, owner_id→business_owners, brand_name UQ, description |
| products | **pid**, store_id→storefronts, pname, type, weight, description, price, stock_qty, is_listed |
| product_orders | **order_id**, buyer_id→buyers, order_date, status(pending\|paid\|shipped\|delivered\|cancelled), delivered_at |
| order_items | **(order_id, pid)**, qty, unit_price (*Contains*) |
| workshops | **workshop_id**, owner_id→workshop_owners, wname, street, city, governorate, open_time, close_time, working_days |
| equipment_types | **type_id**, type_name UQ |
| capabilities | **capability_id**, operation, material, UQ(operation, material) |
| equipment | **eid**, workshop_id→workshops, type_id→equipment_types, model, description, condition, renting_price_per_hour, minimum_time_slot, operational_status(operational\|maintenance\|out_of_service), status(listed\|removed) |
| equipment_capabilities | **(eid, capability_id)**, units_per_hour (*Supports*) |
| requests | **request_id**, business_owner_id→business_owners, type_id→equipment_types, capability_id→capabilities, request_purpose, equipment_name, description, quantity, unit, max_budget_per_hour, desired_start, desired_end, status(open\|fulfilled\|closed), created_at |
| offers | **offer_id**, request_id→requests, eid→equipment, proposed_start, proposed_end, proposed_price_per_hour, message, status(pending\|accepted\|rejected\|withdrawn), created_at |
| bookings | **booking_id**, business_owner_id→business_owners, eid→equipment, offer_id UQ→offers (*Results_In*), start_time, end_time, price_per_hour, status(pending\|accepted\|rejected\|completed\|cancelled), created_at |
| availability_slots | **slot_id**, eid→equipment, booking_id→bookings, start_time, end_time, status(available\|booked\|blocked), UQ(eid, start_time) |
| payments | **payment_id**, kind(order\|booking), order_id UQ, booking_id UQ, amount, method(card\|cash\|wallet), status(pending\|paid\|refunded), payment_date |
| complaints | **complaint_id**, booking_id UQ→bookings (*Concerns*), admin_id→admins (*Handles*), type, description, filed_at, status(open\|resolved\|dismissed), action_taken, resolution_note |
| reviews | **review_id**, kind, reviewer_id→users, order_id, booking_id, rating 1–5, comment, created_at |

## Views (derived attributes)
| View | Gives |
|---|---|
| `v_orders` | Product_Order.TotalPrice |
| `v_bookings` | Booking_Info.Duration (hours), TotalPrice |
| `v_business_owner_trust` | Business_Owner.TrustScore (0–100): average rating (default 3) × 20, minus 10 per upheld complaint |
| `v_workshop_owner_rating` | Workshop_Owner.Rating (average equipment rating) |
| `v_equipment_rating` | Equipment.AvgRating |
| `v_storefront_stats` | Storefront: listed, available and out-of-stock products, total orders |
| `v_workshop_stats` | Workshop: total, available, rented and in-maintenance equipment, completed bookings, pending requests |

## Business rules enforced in SQL
- An order may span storefronts (ER assumption 2). A review covers the whole order (ER assumption 9).
- Cancel an order only while it is `pending` or `paid`, and restore stock.
- Review an order only once it is `delivered`. Review or complain about a booking only once it is `completed`, meaning the equipment was returned (ER assumption 7).
- A slot belongs to at most one booking. A booking's slots must be contiguous and available.
- An accepted offer creates a booking at `proposed_price_per_hour`, rejects the request's other pending offers and marks the request `fulfilled`.
