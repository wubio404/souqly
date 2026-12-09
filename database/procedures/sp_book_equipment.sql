-- Complex: business owner books contiguous available slots [p_start, p_end) of one equipment.
-- p_offer_id/p_price_per_hour are set when the booking comes from an accepted offer.
CREATE OR REPLACE FUNCTION sp_book_equipment(
  p_bo_id INT, p_eid INT, p_start TIMESTAMPTZ, p_end TIMESTAMPTZ,
  p_method VARCHAR DEFAULT 'card', p_offer_id INT DEFAULT NULL, p_price_per_hour NUMERIC DEFAULT NULL)
RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
  v_rate       NUMERIC;
  v_slots      INT;
  v_free       INT;
  v_covered    INTERVAL;
  v_min        TIMESTAMPTZ;
  v_max        TIMESTAMPTZ;
  v_booking_id INT;
BEGIN
  IF p_end <= p_start THEN
    RAISE EXCEPTION 'End time must be after start time' USING ERRCODE = 'P0001';
  END IF;

  SELECT renting_price_per_hour INTO v_rate FROM equipment
  WHERE eid = p_eid AND status = 'listed' AND operational_status = 'operational';
  IF v_rate IS NULL THEN
    RAISE EXCEPTION 'Equipment is not available for booking' USING ERRCODE = 'P0001';
  END IF;

  PERFORM 1 FROM availability_slots
  WHERE eid = p_eid AND start_time >= p_start AND end_time <= p_end FOR UPDATE;

  SELECT COUNT(*), COUNT(*) FILTER (WHERE status = 'available'), SUM(end_time - start_time),
         MIN(start_time), MAX(end_time)
  INTO v_slots, v_free, v_covered, v_min, v_max
  FROM availability_slots
  WHERE eid = p_eid AND start_time >= p_start AND end_time <= p_end;

  IF v_slots = 0 OR v_free < v_slots OR v_min <> p_start OR v_max <> p_end OR v_covered <> p_end - p_start THEN
    RAISE EXCEPTION 'Selected time is not fully available' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO bookings (business_owner_id, eid, offer_id, start_time, end_time, price_per_hour)
  VALUES (p_bo_id, p_eid, p_offer_id, p_start, p_end, COALESCE(p_price_per_hour, v_rate))
  RETURNING booking_id INTO v_booking_id;

  UPDATE availability_slots SET booking_id = v_booking_id, status = 'booked'
  WHERE eid = p_eid AND start_time >= p_start AND end_time <= p_end;

  INSERT INTO payments (kind, booking_id, amount, method)
  SELECT 'booking', booking_id, total_price, p_method FROM v_bookings WHERE booking_id = v_booking_id;

  RETURN v_booking_id;
END $$;
