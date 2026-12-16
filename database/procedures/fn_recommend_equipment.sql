-- Recommends equipment that can do a capability (job), with the estimated hours and cost for the
-- quantity, the free hours it has in the desired window, and its rating. Cheapest first.
-- p_max_budget_per_hour NULL = no budget limit.
CREATE OR REPLACE FUNCTION fn_recommend_equipment(
  p_capability_id INT, p_quantity INT, p_max_budget_per_hour NUMERIC,
  p_desired_start TIMESTAMP, p_desired_end TIMESTAMP)
RETURNS TABLE (
  eid INT, model VARCHAR, type_name VARCHAR, wname VARCHAR, city VARCHAR,
  renting_price_per_hour NUMERIC, units_per_hour NUMERIC, est_hours NUMERIC, est_cost NUMERIC,
  free_hours NUMERIC, avg_rating NUMERIC, image_url TEXT, workshop_image_url TEXT)
LANGUAGE sql AS $$
  SELECT e.eid, e.model, t.type_name, w.wname, w.city, e.renting_price_per_hour, ec.units_per_hour,
         ROUND(p_quantity / ec.units_per_hour, 2),
         ROUND(p_quantity / ec.units_per_hour * e.renting_price_per_hour, 2),
         -- free hours = total length of the machine's available slots inside the desired window
         -- (NULL when the machine has no free slots in that window)
         ROUND((SELECT SUM(EXTRACT(EPOCH FROM s.end_time - s.start_time)) / 3600
                  FROM availability_slots s
                 WHERE s.eid = e.eid AND s.status = 'available'
                   AND s.start_time >= p_desired_start AND s.end_time <= p_desired_end), 2),
         er.avg_rating,
         COALESCE(e.image_url, t.default_image_url)::TEXT,
         w.image_url::TEXT 
  FROM equipment e
  JOIN equipment_capabilities ec ON ec.eid = e.eid
  JOIN equipment_types t         ON t.type_id = e.type_id
  JOIN workshops w               ON w.workshop_id = e.workshop_id
  JOIN users u                   ON u.user_id = w.owner_id
  LEFT JOIN v_equipment_rating er ON er.eid = e.eid
  WHERE ec.capability_id = p_capability_id
    AND e.status = 'listed' AND e.operational_status = 'operational'
    AND u.account_status = 'active'
    AND (p_max_budget_per_hour IS NULL OR e.renting_price_per_hour <= p_max_budget_per_hour)
  ORDER BY p_quantity / ec.units_per_hour * e.renting_price_per_hour ASC, er.avg_rating DESC;
$$;