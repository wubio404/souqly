-- Simple: workshop owner accepts or rejects a pending booking on their equipment.
-- Accepting marks a non-cash payment as paid; rejecting frees the slots and refunds a paid payment.
CREATE OR REPLACE PROCEDURE sp_respond_booking(p_owner_id INT, p_booking_id INT, p_accept BOOLEAN)
LANGUAGE plpgsql AS $$
DECLARE v_status VARCHAR;
BEGIN
  SELECT b.status INTO v_status
  FROM bookings b
  JOIN equipment e ON e.eid = b.eid
  JOIN workshops w ON w.workshop_id = e.workshop_id
  WHERE b.booking_id = p_booking_id AND w.owner_id = p_owner_id
  FOR UPDATE OF b;

  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Booking not found' USING ERRCODE = 'P0001';
  ELSIF v_status <> 'pending' THEN
    RAISE EXCEPTION 'Booking was already answered (status: %)', v_status USING ERRCODE = 'P0001';
  END IF;

  IF p_accept THEN
    UPDATE bookings SET status = 'accepted' WHERE booking_id = p_booking_id;
    UPDATE payments SET status = 'paid', payment_date = now()
    WHERE booking_id = p_booking_id AND status = 'pending' AND method <> 'cash';
  ELSE
    UPDATE bookings SET status = 'rejected' WHERE booking_id = p_booking_id;
    UPDATE availability_slots SET booking_id = NULL, status = 'available' WHERE booking_id = p_booking_id;
    UPDATE payments SET status = 'refunded' WHERE booking_id = p_booking_id AND status = 'paid';
  END IF;
END $$;
