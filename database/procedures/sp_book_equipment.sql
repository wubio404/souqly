-- Business owner books one machine from p_start to p_end. The time must be exactly covered by
-- free availability slots. p_offer_id / p_price_per_hour are only given when the booking comes
-- from an accepted offer (see sp_accept_offer). Returns the new booking_id.
CREATE OR REPLACE FUNCTION sp_book_equipment(
  p_bo_id INT, p_eid INT, p_start TIMESTAMP, p_end TIMESTAMP,
  p_method VARCHAR DEFAULT 'card', p_offer_id INT DEFAULT NULL, p_price_per_hour NUMERIC DEFAULT NULL)
RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
  v_rate       NUMERIC;
  v_first      TIMESTAMP;
  v_last       TIMESTAMP;
  v_covered    INTERVAL;
  v_booking_id INT;
  v_amount     NUMERIC;
BEGIN
  IF p_end <= p_start THEN
    RAISE EXCEPTION 'End time must be after start time';
  END IF;

  -- The machine must be listed, working, and owned by an active workshop owner.
  SELECT e.renting_price_per_hour INTO v_rate
  FROM equipment e
  JOIN workshops w ON w.workshop_id = e.workshop_id
  JOIN users u     ON u.user_id = w.owner_id
  WHERE e.eid = p_eid
    AND e.status = 'listed'
    AND e.operational_status = 'operational'
    AND u.account_status = 'active';
  IF v_rate IS NULL THEN
    RAISE EXCEPTION 'Equipment is not available for booking';
  END IF;

  -- A direct booking uses the machine's own price; a booking from an offer uses the offered price.
  IF p_price_per_hour IS NULL THEN
    p_price_per_hour := v_rate;
  END IF;

  -- Every slot inside the chosen time must be free.
  IF EXISTS (SELECT * FROM availability_slots
             WHERE eid = p_eid AND start_time >= p_start AND end_time <= p_end
               AND status <> 'available') THEN
    RAISE EXCEPTION 'Selected time is not fully available';
  END IF;

  -- The free slots must cover the whole chosen time with no gaps.
  SELECT MIN(start_time), MAX(end_time), SUM(end_time - start_time)
  INTO v_first, v_last, v_covered
  FROM availability_slots
  WHERE eid = p_eid AND start_time >= p_start AND end_time <= p_end;

  IF v_first IS NULL OR v_first <> p_start OR v_last <> p_end OR v_covered <> p_end - p_start THEN
    RAISE EXCEPTION 'Selected time is not fully available';
  END IF;

  INSERT INTO bookings (business_owner_id, eid, offer_id, start_time, end_time, price_per_hour)
  VALUES (p_bo_id, p_eid, p_offer_id, p_start, p_end, p_price_per_hour)
  RETURNING booking_id INTO v_booking_id;

  UPDATE availability_slots
  SET booking_id = v_booking_id, status = 'booked'
  WHERE eid = p_eid AND start_time >= p_start AND end_time <= p_end;

  SELECT total_price INTO v_amount FROM v_bookings WHERE booking_id = v_booking_id;

  INSERT INTO payments (kind, booking_id, amount, method)
  VALUES ('booking', v_booking_id, v_amount, p_method);

  RETURN v_booking_id;
END $$;
