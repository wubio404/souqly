-- Detailed reports: tables with GROUP BY and ORDER BY.
-- p_owner_id limits a report to one owner's storefronts or equipment; NULL means the whole platform.
-- Cancelled orders and rejected/cancelled/pending bookings are not counted as sales or rentals.

-- 1. Top storefronts: orders, units sold, revenue and rating (by revenue).
-- Rating = average rating of the product reviews on orders that contain the brand's products.
CREATE OR REPLACE FUNCTION rpt_top_storefronts(p_owner_id INT DEFAULT NULL)
RETURNS TABLE (brand_name VARCHAR, owner_name TEXT, orders BIGINT, units_sold BIGINT, revenue NUMERIC, avg_rating NUMERIC)
LANGUAGE sql AS $$
  SELECT s.brand_name,
         u.fname || ' ' || u.lname AS owner_name,
         (SELECT COUNT(DISTINCT o.order_id)
          FROM product_orders o
          JOIN order_items oi ON oi.order_id = o.order_id
          JOIN products p     ON p.pid = oi.pid
          WHERE p.store_id = s.store_id AND o.status <> 'cancelled') AS orders,
         COALESCE((SELECT SUM(oi.qty)
                   FROM product_orders o
                   JOIN order_items oi ON oi.order_id = o.order_id
                   JOIN products p     ON p.pid = oi.pid
                   WHERE p.store_id = s.store_id AND o.status <> 'cancelled'), 0) AS units_sold,
         COALESCE((SELECT SUM(oi.qty * oi.unit_price)
                   FROM product_orders o
                   JOIN order_items oi ON oi.order_id = o.order_id
                   JOIN products p     ON p.pid = oi.pid
                   WHERE p.store_id = s.store_id AND o.status <> 'cancelled'), 0) AS revenue,
         (SELECT ROUND(AVG(r.rating), 2)
          FROM reviews r
          WHERE r.kind = 'product'
            AND r.order_id IN (SELECT oi2.order_id
                               FROM order_items oi2
                               JOIN products p2 ON p2.pid = oi2.pid
                               WHERE p2.store_id = s.store_id)) AS avg_rating
  FROM storefronts s
  JOIN users u ON u.user_id = s.owner_id
  WHERE p_owner_id IS NULL OR s.owner_id = p_owner_id
  ORDER BY revenue DESC, s.brand_name;
$$;

-- 2. Equipment performance: bookings, hours rented, revenue and rating per machine.
CREATE OR REPLACE FUNCTION rpt_equipment_performance(p_owner_id INT DEFAULT NULL)
RETURNS TABLE (model VARCHAR, wname VARCHAR, type_name VARCHAR, bookings BIGINT,
               hours_rented NUMERIC, revenue NUMERIC, avg_rating NUMERIC)
LANGUAGE sql AS $$
  SELECT e.model,
         w.wname,
         t.type_name,
         COUNT(b.booking_id) AS bookings,
         COALESCE(SUM(b.duration), 0) AS hours_rented,
         COALESCE(SUM(b.total_price), 0) AS revenue,
         er.avg_rating
  FROM equipment e
  JOIN workshops w            ON w.workshop_id = e.workshop_id
  JOIN equipment_types t      ON t.type_id = e.type_id
  JOIN v_equipment_rating er  ON er.eid = e.eid
  LEFT JOIN v_bookings b      ON b.eid = e.eid AND b.status IN ('accepted', 'completed')
  WHERE p_owner_id IS NULL OR w.owner_id = p_owner_id
  GROUP BY e.eid, e.model, w.wname, t.type_name, er.avg_rating
  ORDER BY revenue DESC, e.model;
$$;

-- 3. Business owner trust: bookings, completed, cancelled, complaints, rating and trust score.
CREATE OR REPLACE FUNCTION rpt_business_owner_trust()
RETURNS TABLE (name TEXT, bookings BIGINT, completed BIGINT, cancelled BIGINT,
               complaints BIGINT, avg_rating NUMERIC, trust_score NUMERIC)
LANGUAGE sql AS $$
  SELECT t.name,
         t.bookings,
         t.completed,
         t.cancelled,
         (SELECT COUNT(*)
          FROM complaints c JOIN bookings b ON b.booking_id = c.booking_id
          WHERE b.business_owner_id = t.business_owner_id),
         t.avg_rating,
         t.trust_score
  FROM v_business_owner_trust t
  ORDER BY t.trust_score DESC, t.name;
$$;

-- 4. Monthly sales per storefront: orders and revenue.
CREATE OR REPLACE FUNCTION rpt_monthly_sales(p_owner_id INT DEFAULT NULL)
RETURNS TABLE (month TEXT, brand_name VARCHAR, orders BIGINT, revenue NUMERIC)
LANGUAGE sql AS $$
  SELECT TO_CHAR(o.order_date, 'YYYY-MM') AS month,
         s.brand_name,
         COUNT(DISTINCT o.order_id) AS orders,
         SUM(oi.qty * oi.unit_price) AS revenue
  FROM product_orders o
  JOIN order_items oi ON oi.order_id = o.order_id
  JOIN products p     ON p.pid = oi.pid
  JOIN storefronts s  ON s.store_id = p.store_id
  WHERE o.status <> 'cancelled'
    AND (p_owner_id IS NULL OR s.owner_id = p_owner_id)
  GROUP BY TO_CHAR(o.order_date, 'YYYY-MM'), s.store_id, s.brand_name
  ORDER BY month DESC, revenue DESC;
$$;

-- 5. Top products: units sold and revenue (best 20 by units).
CREATE OR REPLACE FUNCTION rpt_top_products(p_owner_id INT DEFAULT NULL)
RETURNS TABLE (pname VARCHAR, brand_name VARCHAR, units_sold BIGINT, revenue NUMERIC)
LANGUAGE sql AS $$
  SELECT p.pname,
         s.brand_name,
         SUM(oi.qty) AS units_sold,
         SUM(oi.qty * oi.unit_price) AS revenue
  FROM products p
  JOIN storefronts s      ON s.store_id = p.store_id
  JOIN order_items oi     ON oi.pid = p.pid
  JOIN product_orders o   ON o.order_id = oi.order_id
  WHERE o.status <> 'cancelled'
    AND (p_owner_id IS NULL OR s.owner_id = p_owner_id)
  GROUP BY p.pid, p.pname, s.brand_name
  ORDER BY units_sold DESC, revenue DESC
  LIMIT 20;
$$;
