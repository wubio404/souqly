-- Derived attributes from the ER (dashed ellipses).
-- Written with course-level SQL only: joins, GROUP BY, aggregates and nested queries.

-- Product_Order.TotalPrice
CREATE VIEW v_orders AS
SELECT o.*, COALESCE(SUM(oi.qty * oi.unit_price), 0) AS total_price
FROM product_orders o
LEFT JOIN order_items oi ON oi.order_id = o.order_id
GROUP BY o.order_id;

-- Booking_Info.Duration (hours), Booking_Info.TotalPrice
-- EXTRACT(EPOCH FROM end - start) gives the length in seconds; / 3600 turns it into hours.
CREATE VIEW v_bookings AS
SELECT b.*,
       ROUND(EXTRACT(EPOCH FROM b.end_time - b.start_time) / 3600, 2)                    AS duration,
       ROUND(EXTRACT(EPOCH FROM b.end_time - b.start_time) / 3600 * b.price_per_hour, 2) AS total_price
FROM bookings b;

-- Business_Owner.TrustScore: average rating from workshop owners (3 if none) × 20,
-- minus 10 for every upheld (resolved) complaint, never below 0.
CREATE VIEW v_business_owner_trust AS
SELECT bo.user_id                AS business_owner_id,
       u.fname || ' ' || u.lname AS name,
       (SELECT COUNT(*) FROM bookings b
         WHERE b.business_owner_id = bo.user_id)                                AS bookings,
       (SELECT COUNT(*) FROM bookings b
         WHERE b.business_owner_id = bo.user_id AND b.status = 'completed')     AS completed,
       (SELECT COUNT(*) FROM bookings b
         WHERE b.business_owner_id = bo.user_id AND b.status = 'cancelled')     AS cancelled,
       (SELECT COUNT(*) FROM complaints c JOIN bookings b ON b.booking_id = c.booking_id
         WHERE b.business_owner_id = bo.user_id AND c.status = 'resolved')      AS upheld_complaints,
       (SELECT ROUND(AVG(r.rating), 2) FROM reviews r JOIN bookings b ON b.booking_id = r.booking_id
         WHERE b.business_owner_id = bo.user_id AND r.kind = 'business_owner') AS avg_rating,
       GREATEST(0, ROUND(
         COALESCE((SELECT AVG(r.rating) FROM reviews r JOIN bookings b ON b.booking_id = r.booking_id
                    WHERE b.business_owner_id = bo.user_id AND r.kind = 'business_owner'), 3) * 20
         - 10 * (SELECT COUNT(*) FROM complaints c JOIN bookings b ON b.booking_id = c.booking_id
                  WHERE b.business_owner_id = bo.user_id AND c.status = 'resolved'))) AS trust_score
FROM business_owners bo
JOIN users u ON u.user_id = bo.user_id;

-- Equipment.AvgRating
CREATE VIEW v_equipment_rating AS
SELECT e.eid, ROUND(AVG(r.rating), 2) AS avg_rating, COUNT(r.review_id) AS reviews
FROM equipment e
LEFT JOIN bookings b ON b.eid = e.eid
LEFT JOIN reviews r  ON r.booking_id = b.booking_id AND r.kind = 'equipment'
GROUP BY e.eid;

-- Workshop_Owner.Rating: average equipment rating across all their workshops.
CREATE VIEW v_workshop_owner_rating AS
SELECT wo.user_id AS workshop_owner_id, ROUND(AVG(r.rating), 2) AS rating
FROM workshop_owners wo
LEFT JOIN workshops w ON w.owner_id = wo.user_id
LEFT JOIN equipment e ON e.workshop_id = w.workshop_id
LEFT JOIN bookings b  ON b.eid = e.eid
LEFT JOIN reviews r   ON r.booking_id = b.booking_id AND r.kind = 'equipment'
GROUP BY wo.user_id;

-- Storefront: Total Number Of Listed/Available/Out Of Stock Products, Total Number Of Orders.
CREATE VIEW v_storefront_stats AS
SELECT s.store_id,
       s.brand_name,
       (SELECT COUNT(*) FROM products p
         WHERE p.store_id = s.store_id AND p.is_listed)                      AS listed_products,
       (SELECT COUNT(*) FROM products p
         WHERE p.store_id = s.store_id AND p.is_listed AND p.stock_qty > 0)  AS available_products,
       (SELECT COUNT(*) FROM products p
         WHERE p.store_id = s.store_id AND p.is_listed AND p.stock_qty = 0)  AS out_of_stock_products,
       (SELECT COUNT(DISTINCT oi.order_id)
          FROM order_items oi
          JOIN products p       ON p.pid = oi.pid
          JOIN product_orders o ON o.order_id = oi.order_id
         WHERE p.store_id = s.store_id AND o.status <> 'cancelled')          AS total_orders
FROM storefronts s;

-- Workshop: Total Number Of / Available / Rented / In Maintenance Equipment,
-- NumberOf CompletedBookings, NumberOf PendingRequests (pending bookings awaiting the owner).
CREATE VIEW v_workshop_stats AS
SELECT w.workshop_id,
       w.wname,
       (SELECT COUNT(*) FROM equipment e
         WHERE e.workshop_id = w.workshop_id AND e.status = 'listed')        AS total_equipment,
       (SELECT COUNT(*) FROM equipment e
         WHERE e.workshop_id = w.workshop_id AND e.status = 'listed'
           AND e.operational_status = 'operational')                         AS available_equipment,
       (SELECT COUNT(DISTINCT b.eid) FROM bookings b JOIN equipment e ON e.eid = b.eid
         WHERE e.workshop_id = w.workshop_id AND b.status = 'accepted'
           AND CURRENT_TIMESTAMP BETWEEN b.start_time AND b.end_time)        AS rented_equipment,
       (SELECT COUNT(*) FROM equipment e
         WHERE e.workshop_id = w.workshop_id AND e.status = 'listed'
           AND e.operational_status = 'maintenance')                         AS in_maintenance_equipment,
       (SELECT COUNT(*) FROM bookings b JOIN equipment e ON e.eid = b.eid
         WHERE e.workshop_id = w.workshop_id AND b.status = 'completed')     AS completed_bookings,
       (SELECT COUNT(*) FROM bookings b JOIN equipment e ON e.eid = b.eid
         WHERE e.workshop_id = w.workshop_id AND b.status = 'pending')       AS pending_requests
FROM workshops w;
