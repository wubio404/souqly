# 02 · Auth & Users

## Mechanics
- Passwords are hashed with bcrypt (cost 10) into `users.password_hash`.
- Sessions use a JWT in an httpOnly, SameSite=Lax cookie named `token`, valid for 7 days. The payload is `{ sub: user_id, user_type }`.
- `requireAuth` loads the user on every request. It rejects `banned` users, and `suspended` users until `suspended_until` passes. On expiry it sets the account back to `active`.
- `requireRole(...userTypes)` guards routes by user type.

## Endpoints (`/api/auth`)
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | /signup | email, password, fname, lname, phone_number?, user_type, plus type extras | user_type ∈ buyer, business_owner, workshop_owner. A buyer sends street, city and governorate. A business owner sends `storefront` {brand_name, description?}. A workshop owner sends `workshop` {wname, street, city, governorate, open_time?, close_time?, working_days?}, because each must own at least one (ER assumptions 4–5). Everything is inserted in one transaction. |
| POST | /login | email, password | Sets the cookie |
| POST | /logout | – | Clears the cookie |
| GET | /me | – | Current user |
| POST | /change-password | current_password, new_password | |

## Admin
- **Bootstrap:** `database/seed/000_bootstrap_admin.sql` inserts the first admin (`admin@souqly.local` / `Admin@123`, bcrypt hash). It is the only manual insert, and the admin changes the password after first login.
- `POST /api/admin/admins` takes {email, password, fname, lname, phone_number?} and sets `created_by` to the caller.
- `GET /api/admin/users?q=&user_type=` searches users.
- `PATCH /api/admin/users/:id/status` takes {account_status: active|banned|suspended, suspended_until?}. An admin cannot change their own status.

## Validation
Use zod on every body. Passwords must be at least 8 characters and emails valid; emails are stored lowercase. Errors return `{ error, details? }` with status 400, 401, 403, 404 or 409 (409 for a duplicate email or brand name).
