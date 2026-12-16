-- Managerial reports: one summary row (or one row per group) of numbers.
-- Display columns only, no ids. The API calls them with SELECT * FROM rpt_xxx(...).

-- 1. Users by role, plus signups in the last 30 days.
CREATE OR REPLACE FUNCTION rpt_users_by_role()
RETURNS TABLE (user_type VARCHAR, users BIGINT, new_last_30_days BIGINT)
LANGUAGE sql AS $$
  SELECT u.user_type,
         COUNT(*) AS users,
         (SELECT COUNT(*)
          FROM users u2
          WHERE u2.user_type = u.user_type
            AND u2.created_at >= CURRENT_TIMESTAMP - INTERVAL '30 days') AS new_last_30_days
  FROM users u
  GROUP BY u.user_type
  ORDER BY users DESC;
$$;

-- 2. Orders: count, revenue and min/max/avg order value (cancelled orders are left out).
CREATE OR REPLACE FUNCTION rpt_orders()
RETURNS TABLE (orders BIGINT, revenue NUMERIC, min_order NUMERIC, max_order NUMERIC, avg_order NUMERIC)
LANGUAGE sql AS $$
  SELECT COUNT(*),
         SUM(o.total_price),
         MIN(o.total_price),
         MAX(o.total_price),
         ROUND(AVG(o.total_price), 2)
  FROM v_orders o
  WHERE o.status <> 'cancelled';
$$;

-- 3. Listed product price min/max/avg per product type.
CREATE OR REPLACE FUNCTION rpt_product_prices()
RETURNS TABLE (type VARCHAR, products BIGINT, min_price NUMERIC, max_price NUMERIC, avg_price NUMERIC)
LANGUAGE sql AS $$
  SELECT COALESCE(p.type, 'Uncategorised') AS type,
         COUNT(*) AS products,
         MIN(p.price) AS min_price,
         MAX(p.price) AS max_price,
         ROUND(AVG(p.price), 2) AS avg_price
  FROM products p
  WHERE p.is_listed
  GROUP BY COALESCE(p.type, 'Uncategorised')
  ORDER BY products DESC;
$$;

-- 4. Bookings by status: count, average duration (hours) and average value.
CREATE OR REPLACE FUNCTION rpt_bookings()
RETURNS TABLE (status VARCHAR, bookings BIGINT, avg_hours NUMERIC, avg_value NUMERIC)
LANGUAGE sql AS $$
  SELECT b.status,
         COUNT(*) AS bookings,
         ROUND(AVG(b.duration), 2) AS avg_hours,
         ROUND(AVG(b.total_price), 2) AS avg_value
  FROM v_bookings b
  GROUP BY b.status
  ORDER BY bookings DESC;
$$;

-- 5. Hourly renting price min/max/avg per equipment type (listed equipment).
CREATE OR REPLACE FUNCTION rpt_equipment_prices()
RETURNS TABLE (type_name VARCHAR, equipment BIGINT, min_rate NUMERIC, max_rate NUMERIC, avg_rate NUMERIC)
LANGUAGE sql AS $$
  SELECT t.type_name,
         COUNT(*),
         MIN(e.renting_price_per_hour),
         MAX(e.renting_price_per_hour),
         ROUND(AVG(e.renting_price_per_hour), 2)
  FROM equipment e
  JOIN equipment_types t ON t.type_id = e.type_id
  WHERE e.status = 'listed'
  GROUP BY t.type_name
  ORDER BY t.type_name;
$$;

-- 6. Average rating and review count per review kind.
CREATE OR REPLACE FUNCTION rpt_ratings()
RETURNS TABLE (kind VARCHAR, reviews BIGINT, avg_rating NUMERIC)
LANGUAGE sql AS $$
  SELECT r.kind,
         COUNT(*),
         ROUND(AVG(r.rating), 2)
  FROM reviews r
  GROUP BY r.kind
  ORDER BY r.kind;
$$;

-- 7. Utilisation = booked slot hours / published slot hours (available + booked; blocked slots are not published).
-- p_owner_id limits it to one workshop owner's equipment; NULL means the whole platform.
CREATE OR REPLACE FUNCTION rpt_utilisation(p_owner_id INT DEFAULT NULL)
RETURNS TABLE (published_hours NUMERIC, booked_hours NUMERIC, utilisation_pct NUMERIC)
LANGUAGE sql AS $$
  SELECT
    (SELECT ROUND(SUM(CAST(EXTRACT(EPOCH FROM s.end_time - s.start_time) AS NUMERIC) / 3600), 2)
     FROM availability_slots s
     JOIN equipment e ON e.eid = s.eid
     JOIN workshops w ON w.workshop_id = e.workshop_id
     WHERE s.status IN ('available', 'booked')
       AND (p_owner_id IS NULL OR w.owner_id = p_owner_id)),
    COALESCE(
      (SELECT ROUND(SUM(CAST(EXTRACT(EPOCH FROM s.end_time - s.start_time) AS NUMERIC) / 3600), 2)
       FROM availability_slots s
       JOIN equipment e ON e.eid = s.eid
       JOIN workshops w ON w.workshop_id = e.workshop_id
       WHERE s.status = 'booked'
         AND (p_owner_id IS NULL OR w.owner_id = p_owner_id)), 0),
    ROUND(
      100.0 * COALESCE(
        (SELECT SUM(CAST(EXTRACT(EPOCH FROM s.end_time - s.start_time) AS NUMERIC) / 3600)
         FROM availability_slots s
         JOIN equipment e ON e.eid = s.eid
         JOIN workshops w ON w.workshop_id = e.workshop_id
         WHERE s.status = 'booked'
           AND (p_owner_id IS NULL OR w.owner_id = p_owner_id)), 0)
      / NULLIF(
        (SELECT SUM(CAST(EXTRACT(EPOCH FROM s.end_time - s.start_time) AS NUMERIC) / 3600)
         FROM availability_slots s
         JOIN equipment e ON e.eid = s.eid
         JOIN workshops w ON w.workshop_id = e.workshop_id
         WHERE s.status IN ('available', 'booked')
           AND (p_owner_id IS NULL OR w.owner_id = p_owner_id)), 0),
      2);
$$;

-- 8. Complaints by status, and how long the still-open ones have been waiting (days).
-- The ER has no resolved-at timestamp, so a true resolution time cannot be computed.
CREATE OR REPLACE FUNCTION rpt_complaints()
RETURNS TABLE (open BIGINT, resolved BIGINT, dismissed BIGINT, avg_open_days NUMERIC)
LANGUAGE sql AS $$
  SELECT (SELECT COUNT(*) FROM complaints WHERE status = 'open'),
         (SELECT COUNT(*) FROM complaints WHERE status = 'resolved'),
         (SELECT COUNT(*) FROM complaints WHERE status = 'dismissed'),
         (SELECT ROUND(AVG(CAST(EXTRACT(EPOCH FROM CURRENT_TIMESTAMP - filed_at) AS NUMERIC) / 86400), 1)
          FROM complaints
          WHERE status = 'open');
$$;

-- 9. Offers: offers per request, acceptance rate, proposed price vs. requested budget (per hour).
CREATE OR REPLACE FUNCTION rpt_offers()
RETURNS TABLE (requests BIGINT, offers BIGINT, avg_offers_per_request NUMERIC,
               acceptance_rate_pct NUMERIC, avg_proposed_price NUMERIC, avg_max_budget NUMERIC)
LANGUAGE sql AS $$
  SELECT (SELECT COUNT(*) FROM requests),
         (SELECT COUNT(*) FROM offers),
         ROUND(CAST((SELECT COUNT(*) FROM offers) AS NUMERIC) / NULLIF((SELECT COUNT(*) FROM requests), 0), 2),
         ROUND(100.0 * (SELECT COUNT(*) FROM offers WHERE status = 'accepted')
               / NULLIF((SELECT COUNT(*) FROM offers), 0), 2),
         (SELECT ROUND(AVG(proposed_price_per_hour), 2) FROM offers),
         (SELECT ROUND(AVG(max_budget_per_hour), 2) FROM requests);
$$;
