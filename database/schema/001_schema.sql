-- SOUQLY Database Schema (Standard SQL for PostgreSQL 16)
-- Mapped from ER diagram (project documents/er_only_t16.pdf)

-- ============================================================================
-- 1. Users & Role Subtypes
-- ============================================================================

CREATE TABLE users (
    user_id         SERIAL,
    email           VARCHAR(120) NOT NULL,
    password_hash   TEXT         NOT NULL,
    fname           VARCHAR(50)  NOT NULL,
    lname           VARCHAR(50)  NOT NULL,
    phone_number    VARCHAR(20),
    user_type       VARCHAR(20)  NOT NULL,
    account_status  VARCHAR(10)  NOT NULL DEFAULT 'active',
    suspended_until TIMESTAMP,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id),
    UNIQUE (email),
    CHECK (user_type IN ('buyer', 'business_owner', 'workshop_owner', 'admin')),
    CHECK (account_status IN ('active', 'suspended', 'banned')),
    CONSTRAINT chk_users_phone_required CHECK (
        user_type = 'admin' OR NULLIF(BTRIM(phone_number), '') IS NOT NULL
    ),
    CONSTRAINT chk_users_suspended_until CHECK (
        (account_status = 'suspended' AND suspended_until IS NOT NULL)
        OR (account_status <> 'suspended' AND suspended_until IS NULL)
    )
);

CREATE TABLE buyers (
    user_id     INT          NOT NULL,
    street      VARCHAR(150) NOT NULL,
    city        VARCHAR(60)  NOT NULL,
    governorate VARCHAR(60)  NOT NULL,

    PRIMARY KEY (user_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON DELETE CASCADE
);

CREATE TABLE business_owners (
    user_id INT NOT NULL,

    PRIMARY KEY (user_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON DELETE CASCADE
);

CREATE TABLE workshop_owners (
    user_id INT NOT NULL,

    PRIMARY KEY (user_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON DELETE CASCADE
);

CREATE TABLE admins (
    user_id    INT NOT NULL,
    created_by INT,

    PRIMARY KEY (user_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES admins(user_id)
        ON DELETE SET NULL
);

-- ============================================================================
-- 2. Storefronts, Products & Buyer Orders
-- ============================================================================

CREATE TABLE storefronts (
    store_id    SERIAL,
    owner_id    INT         NOT NULL,
    brand_name  VARCHAR(80) NOT NULL,
    image_url TEXT,
    description TEXT,
    created_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (store_id),
    UNIQUE (brand_name),
    FOREIGN KEY (owner_id) REFERENCES business_owners(user_id)
);

CREATE TABLE products (
    pid         SERIAL,
    store_id    INT           NOT NULL,
    pname       VARCHAR(100)  NOT NULL,
    image_url TEXT,
    type        VARCHAR(50),
    weight      DECIMAL(8,3),
    description TEXT,
    price       DECIMAL(10,2) NOT NULL,
    stock_qty      INT           NOT NULL DEFAULT 0,
    is_listed      BOOLEAN       NOT NULL DEFAULT true,
    admin_unlisted BOOLEAN       NOT NULL DEFAULT false,
    created_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (pid),
    UNIQUE (store_id, pname),
    CHECK (weight > 0),
    CHECK (price > 0),
    CHECK (stock_qty >= 0),
    CONSTRAINT chk_products_admin_unlisted CHECK (NOT is_listed OR NOT admin_unlisted),
    FOREIGN KEY (store_id) REFERENCES storefronts(store_id)
        ON DELETE CASCADE
);

CREATE TABLE product_orders (
    order_id     SERIAL,
    buyer_id     INT         NOT NULL,
    order_date   TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status       VARCHAR(10) NOT NULL DEFAULT 'pending',
    delivered_at TIMESTAMP,

    PRIMARY KEY (order_id),
    CHECK (status IN ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
    CONSTRAINT chk_orders_delivered_at CHECK (
        (status = 'delivered' AND delivered_at IS NOT NULL)
        OR (status <> 'delivered' AND delivered_at IS NULL)
    ),
    FOREIGN KEY (buyer_id) REFERENCES buyers(user_id)
);

CREATE TABLE order_items (
    order_id     INT           NOT NULL,
    pid          INT           NOT NULL,
    qty          INT           NOT NULL,
    unit_price   DECIMAL(10,2) NOT NULL,
    item_status  VARCHAR(10)   NOT NULL DEFAULT 'pending',
    delivered_at TIMESTAMP,

    PRIMARY KEY (order_id, pid),
    CHECK (qty > 0),
    CHECK (unit_price > 0),
    CHECK (item_status IN ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
    CONSTRAINT chk_order_items_delivered_at CHECK (
        (item_status = 'delivered' AND delivered_at IS NOT NULL)
        OR (item_status <> 'delivered' AND delivered_at IS NULL)
    ),
    FOREIGN KEY (order_id) REFERENCES product_orders(order_id)
        ON DELETE CASCADE,
    FOREIGN KEY (pid) REFERENCES products(pid)
);

-- ============================================================================
-- 3. Workshops, Equipment & Capabilities
-- ============================================================================

CREATE TABLE workshops (
    workshop_id  SERIAL,
    owner_id     INT          NOT NULL,
    wname        VARCHAR(100) NOT NULL,
    image_url TEXT,
    street       VARCHAR(150) NOT NULL,
    city         VARCHAR(60)  NOT NULL,
    governorate  VARCHAR(60)  NOT NULL,
    open_time    TIME         NOT NULL DEFAULT '09:00:00',
    close_time   TIME         NOT NULL DEFAULT '17:00:00',
    working_days VARCHAR(60)  NOT NULL DEFAULT 'Sun-Thu',

    PRIMARY KEY (workshop_id),
    CHECK (close_time > open_time),
    FOREIGN KEY (owner_id) REFERENCES workshop_owners(user_id)
);

CREATE TABLE equipment_types (
    type_id   SERIAL,
    type_name VARCHAR(60) NOT NULL,
    default_image_url TEXT,

    PRIMARY KEY (type_id),
    UNIQUE (type_name)
);

CREATE TABLE capabilities (
    capability_id SERIAL,
    operation     VARCHAR(60) NOT NULL,
    material      VARCHAR(60) NOT NULL,

    PRIMARY KEY (capability_id),
    UNIQUE (operation, material)
);

CREATE TABLE equipment (
    eid                     SERIAL,
    workshop_id             INT           NOT NULL,
    type_id                 INT           NOT NULL,
    model                   VARCHAR(100)  NOT NULL,
    image_url TEXT,
    description             TEXT,
    condition               VARCHAR(10)   NOT NULL DEFAULT 'good',
    renting_price_per_hour  DECIMAL(10,2) NOT NULL,
    minimum_time_slot       INT           NOT NULL DEFAULT 60,
    operational_status      VARCHAR(15)   NOT NULL DEFAULT 'operational',
    status                  VARCHAR(10)   NOT NULL DEFAULT 'listed',
    admin_unlisted          BOOLEAN       NOT NULL DEFAULT false,
    created_at              TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (eid),
    CHECK (condition IN ('new', 'good', 'fair')),
    CHECK (renting_price_per_hour > 0),
    CHECK (minimum_time_slot > 0),
    CHECK (operational_status IN ('operational', 'maintenance', 'out_of_service')),
    CHECK (status IN ('listed', 'removed')),
    CONSTRAINT chk_equipment_admin_unlisted CHECK (status <> 'listed' OR NOT admin_unlisted),
    FOREIGN KEY (workshop_id) REFERENCES workshops(workshop_id)
        ON DELETE CASCADE,
    FOREIGN KEY (type_id) REFERENCES equipment_types(type_id)
        ON DELETE RESTRICT
);

CREATE TABLE equipment_capabilities (
    eid            INT           NOT NULL,
    capability_id  INT           NOT NULL,
    units_per_hour DECIMAL(10,2) NOT NULL,

    PRIMARY KEY (eid, capability_id),
    CHECK (units_per_hour > 0),
    FOREIGN KEY (eid) REFERENCES equipment(eid)
        ON DELETE CASCADE,
    FOREIGN KEY (capability_id) REFERENCES capabilities(capability_id)
        ON DELETE RESTRICT
);

-- ============================================================================
-- 4. Requests, Offers, Bookings & Availability Slots
-- ============================================================================

CREATE TABLE requests (
    request_id          SERIAL,
    business_owner_id   INT           NOT NULL,
    type_id             INT,
    capability_id       INT,
    request_purpose     VARCHAR(10)   NOT NULL,
    equipment_name      VARCHAR(100),
    description         TEXT,
    quantity            INT,
    unit                VARCHAR(20),
    max_budget_per_hour DECIMAL(10,2),
    desired_start       TIMESTAMP     NOT NULL,
    desired_end         TIMESTAMP     NOT NULL,
    status              VARCHAR(10)   NOT NULL DEFAULT 'open',
    created_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (request_id),
    CHECK (request_purpose IN ('equipment', 'production')),
    CHECK (quantity > 0),
    CHECK (max_budget_per_hour > 0),
    CHECK (status IN ('open', 'fulfilled', 'closed')),
    CHECK (desired_end > desired_start),
    CONSTRAINT chk_requests_purpose_fields CHECK (
        (request_purpose = 'equipment' AND type_id IS NOT NULL AND capability_id IS NULL)
        OR (request_purpose = 'production' AND capability_id IS NOT NULL AND type_id IS NULL AND quantity IS NOT NULL)
    ),
    CONSTRAINT chk_requests_production_unit CHECK (
        request_purpose <> 'production' OR quantity IS NULL OR NULLIF(BTRIM(unit), '') IS NOT NULL
    ),
    FOREIGN KEY (business_owner_id) REFERENCES business_owners(user_id),
    FOREIGN KEY (type_id) REFERENCES equipment_types(type_id)
        ON DELETE RESTRICT,
    FOREIGN KEY (capability_id) REFERENCES capabilities(capability_id)
        ON DELETE RESTRICT
);

CREATE TABLE offers (
    offer_id                SERIAL,
    request_id              INT           NOT NULL,
    eid                     INT           NOT NULL,
    proposed_start          TIMESTAMP     NOT NULL,
    proposed_end            TIMESTAMP     NOT NULL,
    proposed_price_per_hour DECIMAL(10,2) NOT NULL,
    message                 TEXT,
    status                  VARCHAR(10)   NOT NULL DEFAULT 'pending',
    created_at              TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (offer_id),
    CHECK (proposed_price_per_hour > 0),
    CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')),
    CHECK (proposed_end > proposed_start),
    FOREIGN KEY (request_id) REFERENCES requests(request_id)
        ON DELETE CASCADE,
    FOREIGN KEY (eid) REFERENCES equipment(eid)
);

CREATE TABLE bookings (
    booking_id        SERIAL,
    business_owner_id INT           NOT NULL,
    eid               INT           NOT NULL,
    offer_id          INT,
    start_time        TIMESTAMP     NOT NULL,
    end_time          TIMESTAMP     NOT NULL,
    price_per_hour    DECIMAL(10,2) NOT NULL,
    status            VARCHAR(10)   NOT NULL DEFAULT 'pending',
    created_at        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (booking_id),
    UNIQUE (offer_id),
    CHECK (price_per_hour > 0),
    CHECK (status IN ('pending', 'accepted', 'rejected', 'completed', 'cancelled')),
    CHECK (end_time > start_time),
    FOREIGN KEY (business_owner_id) REFERENCES business_owners(user_id),
    FOREIGN KEY (eid) REFERENCES equipment(eid),
    FOREIGN KEY (offer_id) REFERENCES offers(offer_id)
);

CREATE TABLE availability_slots (
    slot_id    SERIAL,
    eid        INT         NOT NULL,
    booking_id INT,
    start_time TIMESTAMP   NOT NULL,
    end_time   TIMESTAMP   NOT NULL,
    status     VARCHAR(10) NOT NULL DEFAULT 'available',

    PRIMARY KEY (slot_id),
    UNIQUE (eid, start_time),
    CHECK (status IN ('available', 'booked', 'blocked')),
    CHECK (end_time > start_time),
    CHECK (
        (status = 'booked' AND booking_id IS NOT NULL)
        OR (status <> 'booked' AND booking_id IS NULL)
    ),
    FOREIGN KEY (eid) REFERENCES equipment(eid)
        ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
        ON DELETE SET NULL
);

-- ============================================================================
-- 5. Payments, Complaints & Reviews
-- ============================================================================

CREATE TABLE payments (
    payment_id   SERIAL,
    kind         VARCHAR(10)   NOT NULL,
    order_id     INT,
    booking_id   INT,
    amount       DECIMAL(12,2) NOT NULL,
    method       VARCHAR(10)   NOT NULL,
    status       VARCHAR(10)   NOT NULL DEFAULT 'pending',
    payment_date TIMESTAMP,

    PRIMARY KEY (payment_id),
    UNIQUE (order_id),
    UNIQUE (booking_id),
    CHECK (kind IN ('order', 'booking')),
    CHECK (amount >= 0),
    CHECK (method IN ('card', 'cash', 'wallet')),
    CHECK (status IN ('pending', 'paid', 'refunded')),
    CONSTRAINT chk_payments_payment_date CHECK (
        (status = 'pending' AND payment_date IS NULL)
        OR (status IN ('paid', 'refunded') AND payment_date IS NOT NULL)
    ),
    CHECK (
        (kind = 'order' AND order_id IS NOT NULL AND booking_id IS NULL)
        OR (kind = 'booking' AND booking_id IS NOT NULL AND order_id IS NULL)
    ),
    FOREIGN KEY (order_id) REFERENCES product_orders(order_id)
        ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
        ON DELETE CASCADE
);

CREATE TABLE complaints (
    complaint_id    SERIAL,
    booking_id      INT         NOT NULL,
    admin_id        INT,
    type            VARCHAR(30) NOT NULL,
    description     TEXT        NOT NULL,
    filed_at        TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status          VARCHAR(10) NOT NULL DEFAULT 'open',
    action_taken    TEXT,
    resolution_note TEXT,

    PRIMARY KEY (complaint_id),
    UNIQUE (booking_id),
    CHECK (status IN ('open', 'resolved', 'dismissed')),
    CHECK (status = 'open' OR admin_id IS NOT NULL),
    CONSTRAINT chk_complaints_action_taken CHECK (
        status = 'open' OR NULLIF(BTRIM(action_taken), '') IS NOT NULL
    ),
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id),
    FOREIGN KEY (admin_id) REFERENCES admins(user_id)
        ON DELETE SET NULL
);

CREATE TABLE reviews (
    review_id   SERIAL,
    kind        VARCHAR(15) NOT NULL,
    reviewer_id INT         NOT NULL,
    order_id    INT,
    booking_id  INT,
    rating      INT         NOT NULL,
    comment     TEXT,
    created_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    viewed_at   TIMESTAMP,

    PRIMARY KEY (review_id),
    UNIQUE (kind, order_id),
    UNIQUE (kind, booking_id),
    CHECK (kind IN ('product', 'equipment', 'business_owner')),
    CHECK (rating >= 1 AND rating <= 5),
    CHECK (
        (kind = 'product' AND order_id IS NOT NULL AND booking_id IS NULL)
        OR (kind <> 'product' AND booking_id IS NOT NULL AND order_id IS NULL)
    ),
    FOREIGN KEY (reviewer_id) REFERENCES users(user_id),
    FOREIGN KEY (order_id) REFERENCES product_orders(order_id)
        ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
        ON DELETE CASCADE
);