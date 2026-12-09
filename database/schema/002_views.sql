-- Derived attributes from the ER (dashed ellipses).

-- Product_Order.TotalPrice
CREATE VIEW v_orders AS
SELECT o.*, COALESCE(SUM(oi.qty * oi.unit_price), 0)::NUMERIC(12,2) AS total_price
FROM product_orders o
LEFT JOIN order_items oi ON oi.order_id = o.order_id
GROUP BY o.order_id;

-- Booking_Info.Duration (hours), Booking_Info.TotalPrice
CREATE VIEW v_bookings AS
SELECT b.*,
       (EXTRACT(EPOCH FROM b.end_time - b.start_time) / 3600)::NUMERIC(8,2)                    AS duration,
       (EXTRACT(EPOCH FROM b.end_time - b.start_time) / 3600 * b.price_per_hour)::NUMERIC(12,2) AS total_price
FROM bookings b;

-- Business_Owner.TrustScore: avg workshop-owner rating (default 3) × 20, minus 10 per upheld complaint.
CREATE VIEW v_business_owner_trust AS
SELECT bo.user_id                                                       AS business_owner_id,
       u.fname || ' ' || u.lname                                        AS name,
       COUNT(b.booking_id)                                              AS bookings,
       COUNT(b.booking_id) FILTER (WHERE b.status = 'completed')        AS completed,
       COUNT(b.booking_id) FILTER (WHERE b.status = 'cancelled')        AS cancelled,
       COUNT(c.complaint_id) FILTER (WHERE c.status = 'resolved')       AS upheld_complaints,
       ROUND(AVG(r.rating), 2)                                          AS avg_rating,
       GREATEST(0, LEAST(100, ROUND(COALESCE(AVG(r.rating), 3) * 20
         - 10 * COUNT(c.complaint_id) FILTER (WHERE c.status = 'resolved'))))::INT AS trust_score
FROM business_owners bo
JOIN users u           ON u.user_id = bo.user_id
LEFT JOIN bookings b   ON b.business_owner_id = bo.user_id
LEFT JOIN reviews r    ON r.booking_id = b.booking_id AND r.kind = 'business_owner'
LEFT JOIN complaints c ON c.booking_id = b.booking_id
GROUP BY bo.user_id, u.fname, u.lname;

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
       COUNT(*) FILTER (WHERE p.is_listed)                        AS listed_products,
       COUNT(*) FILTER (WHERE p.is_listed AND p.stock_qty > 0)    AS available_products,
       COUNT(*) FILTER (WHERE p.is_listed AND p.stock_qty = 0)    AS out_of_stock_products,
       (SELECT COUNT(DISTINCT oi.order_id)
          FROM order_items oi
          JOIN products px       ON px.pid = oi.pid
          JOIN product_orders o  ON o.order_id = oi.order_id AND o.status <> 'cancelled'
         WHERE px.store_id = s.store_id)                          AS total_orders
FROM storefronts s
LEFT JOIN products p ON p.store_id = s.store_id
GROUP BY s.store_id, s.brand_name;

-- Workshop: Total Number Of / Available / Rented / In Maintenance Equipment,
-- NumberOf CompletedBookings, NumberOf PendingRequests (pending bookings awaiting the owner).
CREATE VIEW v_workshop_stats AS
SELECT w.workshop_id,
       w.wname,
       COUNT(DISTINCT e.eid) FILTER (WHERE e.status = 'listed')                                         AS total_equipment,
       COUNT(DISTINCT e.eid) FILTER (WHERE e.status = 'listed' AND e.operational_status = 'operational') AS available_equipment,
       COUNT(DISTINCT e.eid) FILTER (WHERE b.status = 'accepted' AND now() BETWEEN b.start_time AND b.end_time) AS rented_equipment,
       COUNT(DISTINCT e.eid) FILTER (WHERE e.status = 'listed' AND e.operational_status = 'maintenance') AS in_maintenance_equipment,
       COUNT(DISTINCT b.booking_id) FILTER (WHERE b.status = 'completed')                               AS completed_bookings,
       COUNT(DISTINCT b.booking_id) FILTER (WHERE b.status = 'pending')                                 AS pending_requests
FROM workshops w
LEFT JOIN equipment e ON e.workshop_id = w.workshop_id
LEFT JOIN bookings b  ON b.eid = e.eid
GROUP BY w.workshop_id, w.wname;
