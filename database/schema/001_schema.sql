-- SOUQLY schema (PostgreSQL 16), mapped from project documents/er_only_t16.pdf.
-- Column names are the ER attribute names in snake_case. Run via `npm run db:reset`.

-- User (disjoint, total specialisation) ---------------------------------------

CREATE TABLE users (
  user_id         SERIAL PRIMARY KEY,
  email           VARCHAR(120) NOT NULL UNIQUE,
  password_hash   TEXT         NOT NULL,
  fname           VARCHAR(50)  NOT NULL,
  lname           VARCHAR(50)  NOT NULL,
  phone_number    VARCHAR(20),
  user_type       VARCHAR(20)  NOT NULL CHECK (user_type IN ('buyer','business_owner','workshop_owner','admin')),
  account_status  VARCHAR(10)  NOT NULL DEFAULT 'active' CHECK (account_status IN ('active','suspended','banned')),
  suspended_until TIMESTAMPTZ,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
  CHECK (account_status <> 'suspended' OR suspended_until IS NOT NULL)
);

CREATE TABLE buyers (
  user_id     INT PRIMARY KEY REFERENCES users ON DELETE CASCADE,
  street      VARCHAR(150) NOT NULL,
  city        VARCHAR(60)  NOT NULL,
  governorate VARCHAR(60)  NOT NULL
);

CREATE TABLE business_owners (
  user_id INT PRIMARY KEY REFERENCES users ON DELETE CASCADE
);

CREATE TABLE workshop_owners (
  user_id INT PRIMARY KEY REFERENCES users ON DELETE CASCADE
);

CREATE TABLE admins (
  user_id    INT PRIMARY KEY REFERENCES users ON DELETE CASCADE,
  created_by INT REFERENCES admins ON DELETE SET NULL  -- Creates (1 creator : N created); NULL only for the first admin
);

-- Storefront & Product --------------------------------------------------------

CREATE TABLE storefronts (
  store_id    SERIAL PRIMARY KEY,
  owner_id    INT NOT NULL REFERENCES business_owners,  -- Owns
  brand_name  VARCHAR(80) NOT NULL UNIQUE,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE products (
  pid         SERIAL PRIMARY KEY,
  store_id    INT NOT NULL REFERENCES storefronts ON DELETE CASCADE,  -- Lists
  pname       VARCHAR(100) NOT NULL,
  type        VARCHAR(50),
  weight      NUMERIC(8,3) CHECK (weight > 0),  -- kg
  description TEXT,
  price       NUMERIC(10,2) NOT NULL CHECK (price > 0),
  stock_qty   INT NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  is_listed   BOOLEAN NOT NULL DEFAULT true,  -- admin/owner removal keeps history
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (store_id, pname)
);

CREATE TABLE product_orders (
  order_id     SERIAL PRIMARY KEY,
  buyer_id     INT NOT NULL REFERENCES buyers,  -- Places
  order_date   TIMESTAMPTZ NOT NULL DEFAULT now(),
  status       VARCHAR(10) NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending','paid','shipped','delivered','cancelled')),
  delivered_at TIMESTAMPTZ,
  CHECK (status <> 'delivered' OR delivered_at IS NOT NULL)
);

CREATE TABLE order_items (  -- Contains (M:N) with Qty, UnitPrice
  order_id   INT REFERENCES product_orders ON DELETE CASCADE,
  pid        INT REFERENCES products,
  qty        INT NOT NULL CHECK (qty > 0),
  unit_price NUMERIC(10,2) NOT NULL CHECK (unit_price > 0),
  PRIMARY KEY (order_id, pid)
);

-- Workshop, Equipment, Capability ---------------------------------------------

CREATE TABLE workshops (
  workshop_id  SERIAL PRIMARY KEY,
  owner_id     INT NOT NULL REFERENCES workshop_owners,  -- Owns
  wname        VARCHAR(100) NOT NULL,
  street       VARCHAR(150) NOT NULL,
  city         VARCHAR(60)  NOT NULL,
  governorate  VARCHAR(60)  NOT NULL,
  open_time    TIME NOT NULL DEFAULT '09:00',
  close_time   TIME NOT NULL DEFAULT '17:00',
  working_days VARCHAR(60) NOT NULL DEFAULT 'Sun-Thu',
  CHECK (close_time > open_time)
);

CREATE TABLE equipment_types (
  type_id   SERIAL PRIMARY KEY,
  type_name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE capabilities (
  capability_id SERIAL PRIMARY KEY,
  operation     VARCHAR(60) NOT NULL,
  material      VARCHAR(60) NOT NULL,
  UNIQUE (operation, material)
);

CREATE TABLE equipment (
  eid                     SERIAL PRIMARY KEY,
  workshop_id             INT NOT NULL REFERENCES workshops ON DELETE CASCADE,  -- Houses
  type_id                 INT NOT NULL REFERENCES equipment_types,              -- BelongsTo
  model                   VARCHAR(100) NOT NULL,
  description             TEXT,
  condition               VARCHAR(10) NOT NULL DEFAULT 'good' CHECK (condition IN ('new','good','fair')),
  renting_price_per_hour  NUMERIC(10,2) NOT NULL CHECK (renting_price_per_hour > 0),
  minimum_time_slot       INT NOT NULL DEFAULT 60 CHECK (minimum_time_slot > 0),  -- minutes
  operational_status      VARCHAR(15) NOT NULL DEFAULT 'operational'
                          CHECK (operational_status IN ('operational','maintenance','out_of_service')),
  status                  VARCHAR(10) NOT NULL DEFAULT 'listed' CHECK (status IN ('listed','removed')),
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE equipment_capabilities (  -- Supports (M:N) with UnitsPerHour
  eid            INT REFERENCES equipment ON DELETE CASCADE,
  capability_id  INT REFERENCES capabilities,
  units_per_hour NUMERIC(10,2) NOT NULL CHECK (units_per_hour > 0),
  PRIMARY KEY (eid, capability_id)
);

-- Request, Offer, Booking_Info, Availability ----------------------------------

CREATE TABLE requests (
  request_id           SERIAL PRIMARY KEY,
  business_owner_id    INT NOT NULL REFERENCES business_owners,  -- Creates
  type_id              INT REFERENCES equipment_types,           -- Classifies
  capability_id        INT REFERENCES capabilities,              -- Requires
  request_purpose      VARCHAR(10) NOT NULL CHECK (request_purpose IN ('equipment','production')),
  equipment_name       VARCHAR(100),
  description          TEXT,
  quantity             INT CHECK (quantity > 0),
  unit                 VARCHAR(20),
  max_budget_per_hour  NUMERIC(10,2) CHECK (max_budget_per_hour > 0),
  desired_start        TIMESTAMPTZ NOT NULL,
  desired_end          TIMESTAMPTZ NOT NULL,
  status               VARCHAR(10) NOT NULL DEFAULT 'open' CHECK (status IN ('open','fulfilled','closed')),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (desired_end > desired_start),
  CHECK (request_purpose <> 'equipment'  OR type_id IS NOT NULL),
  CHECK (request_purpose <> 'production' OR (capability_id IS NOT NULL AND quantity IS NOT NULL))
);

CREATE TABLE offers (
  offer_id                 SERIAL PRIMARY KEY,
  request_id               INT NOT NULL REFERENCES requests ON DELETE CASCADE,  -- Receives
  eid                      INT NOT NULL REFERENCES equipment,                   -- Proposed_In
  proposed_start           TIMESTAMPTZ NOT NULL,
  proposed_end             TIMESTAMPTZ NOT NULL,
  proposed_price_per_hour  NUMERIC(10,2) NOT NULL CHECK (proposed_price_per_hour > 0),
  message                  TEXT,
  status                   VARCHAR(10) NOT NULL DEFAULT 'pending'
                           CHECK (status IN ('pending','accepted','rejected','withdrawn')),
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (proposed_end > proposed_start)
);

CREATE TABLE bookings (  -- Booking_Info
  booking_id        SERIAL PRIMARY KEY,
  business_owner_id INT NOT NULL REFERENCES business_owners,  -- Makes
  eid               INT NOT NULL REFERENCES equipment,        -- Reserves
  offer_id          INT UNIQUE REFERENCES offers,             -- Results_In (NULL for direct bookings)
  start_time        TIMESTAMPTZ NOT NULL,
  end_time          TIMESTAMPTZ NOT NULL,
  price_per_hour    NUMERIC(10,2) NOT NULL CHECK (price_per_hour > 0),
  status            VARCHAR(10) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','accepted','rejected','completed','cancelled')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_time > start_time)
);

CREATE TABLE availability_slots (  -- Availability
  slot_id    SERIAL PRIMARY KEY,
  eid        INT NOT NULL REFERENCES equipment ON DELETE CASCADE,  -- Has
  booking_id INT REFERENCES bookings ON DELETE SET NULL,           -- Occupies (NULL = free)
  start_time TIMESTAMPTZ NOT NULL,
  end_time   TIMESTAMPTZ NOT NULL,
  status     VARCHAR(10) NOT NULL DEFAULT 'available' CHECK (status IN ('available','booked','blocked')),
  UNIQUE (eid, start_time),
  CHECK (end_time > start_time),
  CHECK ((status = 'booked') = (booking_id IS NOT NULL))
);

-- Payment (Order_Payment | Booking_Payment), single table with discriminator ----

CREATE TABLE payments (
  payment_id   SERIAL PRIMARY KEY,
  kind         VARCHAR(10) NOT NULL CHECK (kind IN ('order','booking')),
  order_id     INT UNIQUE REFERENCES product_orders ON DELETE CASCADE,  -- Has (1:1)
  booking_id   INT UNIQUE REFERENCES bookings ON DELETE CASCADE,        -- Has (1:1)
  amount       NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
  method       VARCHAR(10) NOT NULL CHECK (method IN ('card','cash','wallet')),
  status       VARCHAR(10) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','refunded')),
  payment_date TIMESTAMPTZ,
  CHECK ((kind = 'order'   AND order_id IS NOT NULL AND booking_id IS NULL) OR
         (kind = 'booking' AND booking_id IS NOT NULL AND order_id IS NULL))
);

-- Complaint, Review -----------------------------------------------------------

CREATE TABLE complaints (
  complaint_id    SERIAL PRIMARY KEY,
  booking_id      INT NOT NULL UNIQUE REFERENCES bookings,  -- Concerns
  admin_id        INT REFERENCES admins ON DELETE SET NULL, -- Handles (NULL until an admin picks it up)
  type            VARCHAR(30) NOT NULL,
  description     TEXT NOT NULL,
  filed_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  status          VARCHAR(10) NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved','dismissed')),
  action_taken    TEXT,
  resolution_note TEXT,
  CHECK (status = 'open' OR admin_id IS NOT NULL)
);

-- Review (Product_Review | Equipment_Review | BusinessOwner_Review), single table with discriminator.
-- reviewer_id maps Writes; order_id/booking_id map Rated_By.
CREATE TABLE reviews (
  review_id   SERIAL PRIMARY KEY,
  kind        VARCHAR(15) NOT NULL CHECK (kind IN ('product','equipment','business_owner')),
  reviewer_id INT NOT NULL REFERENCES users,
  order_id    INT REFERENCES product_orders ON DELETE CASCADE,
  booking_id  INT REFERENCES bookings ON DELETE CASCADE,
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (kind, order_id),
  UNIQUE (kind, booking_id),
  CHECK ((kind = 'product' AND order_id IS NOT NULL AND booking_id IS NULL) OR
         (kind <> 'product' AND booking_id IS NOT NULL AND order_id IS NULL))
);

-- Indexes on FKs used in joins/filters ----------------------------------------

CREATE INDEX ON storefronts (owner_id);
CREATE INDEX ON products (store_id);
CREATE INDEX ON product_orders (buyer_id);
CREATE INDEX ON order_items (pid);
CREATE INDEX ON workshops (owner_id);
CREATE INDEX ON equipment (workshop_id);
CREATE INDEX ON equipment (type_id);
CREATE INDEX ON requests (business_owner_id);
CREATE INDEX ON offers (request_id);
CREATE INDEX ON bookings (business_owner_id);
CREATE INDEX ON bookings (eid);
CREATE INDEX ON availability_slots (booking_id);
CREATE INDEX ON reviews (reviewer_id);
