# 03 · Features

The API is grouped by role: `/api/buyer`, `/api/bo`, `/api/wo`, `/api/admin`, plus public `/api/catalog`. Each screen maps to one operation. Pickers show names, never IDs. "SP:" marks a call to a stored procedure or function (see `04`).

## Public catalog
- Browse and search brands by name or category, browse a brand's listed products, view product details. Used by guests and buyers.
- Browse equipment by type with filters for city, price and capability. Used by business owners.

## Buyer
| # | Feature | Notes |
|---|---|---|
| B1 | Account | Sign up, log in, log out, change password, edit address |
| B2 | Browse brands | Search and filter; shows average rating |
| B3 | Browse products in a brand | Shows stock and price |
| B4 | Cart → place order and pay | Items may come from several brands. SP: `sp_place_order` |
| B5 | Order history and status | List and detail with items and brand names |
| B6 | Cancel order | Only while pending or paid. SP: `sp_cancel_order` |
| B7 | Rate order | Once, after delivery |

## Business Owner
| # | Feature | Notes |
|---|---|---|
| O1 | Account | Signup also creates the first storefront |
| O2 | Storefronts and products | CRUD storefronts; add, edit and unlist products; set type, weight, price and stock. SP: `sp_upsert_product` |
| O3 | Explore equipment | By type or capability, with workshop, city, rate and rating |
| O4 | Book equipment | Choose free slots and pay. SP: `sp_book_equipment` |
| O5 | Create a request | (a) *equipment*: type, equipment name, desired dates, max budget per hour. (b) *production*: capability, quantity and unit, max budget per hour, desired dates, which returns recommendations with estimated hours and cost (SP: `fn_recommend_equipment`); book one directly or post the request |
| O6 | My requests → offers | Accept (SP: `sp_accept_offer`) or reject |
| O7 | My bookings | View, cancel pending or accepted bookings (frees the slots) |
| O8 | Rate a booking | Equipment review after completion |
| O9 | Manage buyer orders | Orders containing my products: mark shipped, then delivered |
| O10 | Business reports | Per storefront: revenue, top products, ratings |

## Workshop Owner
| # | Feature | Notes |
|---|---|---|
| W1 | Account | Signup also creates the first workshop |
| W2 | Workshops | CRUD: details, location, working hours |
| W3 | Equipment | Add, edit and remove equipment; set type, model, condition, renting price per hour, minimum time slot and operational status |
| W4 | Capabilities | Attach capabilities with units per hour |
| W5 | Availability | Publish slots for a date range (split into minimum-slot blocks) |
| W6 | Booking requests | Accept or reject, showing the requester's trust score. SP: `sp_respond_booking` |
| W7 | Open requests → make an offer | Matching type or capability only |
| W8 | Active bookings | View the business owner's contact details and mark completed |
| W9 | Rental history | Completed and cancelled bookings |
| W10 | Rate a business owner | After completion |
| W11 | File a complaint | After completion; one per booking |
| W12 | Rental reports | Utilisation, revenue, top equipment |

## Admin
| # | Feature | Notes |
|---|---|---|
| A1 | Log in, log out, change password | No signup |
| A2 | Create admin | |
| A3 | Manage users | Search; ban, unban, or suspend until a date |
| A4 | Complaints | Review, resolve or dismiss, record the action (can also suspend the business owner) |
| A5 | Moderate listings | View and unlist products and equipment |
| A6 | Reports | Every managerial and detailed report |
