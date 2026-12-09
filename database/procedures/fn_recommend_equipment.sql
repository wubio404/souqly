-- Complex: equipment that supports a capability, with estimated hours/cost for the quantity,
-- free hours in the desired window and rating. p_max_budget_per_hour NULL = no limit.
CREATE OR REPLACE FUNCTION fn_recommend_equipment(
  p_capability_id INT, p_quantity INT, p_max_budget_per_hour NUMERIC,
  p_desired_start TIMESTAMPTZ, p_desired_end TIMESTAMPTZ)
RETURNS TABLE (
  eid INT, model VARCHAR, type_name VARCHAR, wname VARCHAR, city VARCHAR,
  renting_price_per_hour NUMERIC, units_per_hour NUMERIC, est_hours NUMERIC, est_cost NUMERIC,
  free_hours NUMERIC, avg_rating NUMERIC)
LANGUAGE sql STABLE AS $$
  WITH free AS (
    SELECT s.eid, SUM(EXTRACT(EPOCH FROM s.end_time - s.start_time) / 3600) AS hours
    FROM availability_slots s
    WHERE s.status = 'available' AND s.start_time >= p_desired_start AND s.end_time <= p_desired_end
    GROUP BY s.eid
  )
  SELECT e.eid, e.model, t.type_name, w.wname, w.city, e.renting_price_per_hour, ec.units_per_hour,
         ROUND(p_quantity / ec.units_per_hour, 2),
         ROUND(p_quantity / ec.units_per_hour * e.renting_price_per_hour, 2),
         ROUND(COALESCE(f.hours, 0), 2),
         er.avg_rating
  FROM equipment e
  JOIN equipment_capabilities ec ON ec.eid = e.eid AND ec.capability_id = p_capability_id
  JOIN equipment_types t ON t.type_id = e.type_id
  JOIN workshops w       ON w.workshop_id = e.workshop_id
  JOIN users u           ON u.user_id = w.owner_id AND u.account_status = 'active'
  LEFT JOIN free f       ON f.eid = e.eid
  LEFT JOIN v_equipment_rating er ON er.eid = e.eid
  WHERE e.status = 'listed' AND e.operational_status = 'operational'
    AND (p_max_budget_per_hour IS NULL OR e.renting_price_per_hour <= p_max_budget_per_hour)
  ORDER BY (COALESCE(f.hours, 0) >= p_quantity / ec.units_per_hour) DESC,
           p_quantity / ec.units_per_hour * e.renting_price_per_hour,
           er.avg_rating DESC NULLS LAST;
$$;
