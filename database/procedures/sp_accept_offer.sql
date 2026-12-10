-- Business owner accepts an offer on their open request. Books the offered time at the proposed
-- price (through sp_book_equipment), confirms the booking (the workshop owner already agreed by
-- making the offer), rejects the other pending offers and marks the request fulfilled.
-- Returns the new booking_id.
CREATE OR REPLACE FUNCTION sp_accept_offer(p_bo_id INT, p_offer_id INT, p_method VARCHAR DEFAULT 'card')
RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
  v_request_id     INT;
  v_request_status VARCHAR;
  v_offer_status   VARCHAR;
  v_eid            INT;
  v_start          TIMESTAMP;
  v_end            TIMESTAMP;
  v_price          NUMERIC;
  v_booking_id     INT;
BEGIN
  SELECT o.request_id, r.status, o.status, o.eid, o.proposed_start, o.proposed_end, o.proposed_price_per_hour
  INTO v_request_id, v_request_status, v_offer_status, v_eid, v_start, v_end, v_price
  FROM offers o
  JOIN requests r ON r.request_id = o.request_id
  WHERE o.offer_id = p_offer_id AND r.business_owner_id = p_bo_id;

  IF v_request_id IS NULL THEN
    RAISE EXCEPTION 'Offer not found';
  END IF;
  IF v_request_status <> 'open' THEN
    RAISE EXCEPTION 'This request is no longer open';
  END IF;
  IF v_offer_status <> 'pending' THEN
    RAISE EXCEPTION 'This offer is no longer pending';
  END IF;

  v_booking_id := sp_book_equipment(p_bo_id, v_eid, v_start, v_end, p_method, p_offer_id, v_price);

  UPDATE bookings SET status = 'accepted' WHERE booking_id = v_booking_id;
  UPDATE payments SET status = 'paid', payment_date = CURRENT_TIMESTAMP
  WHERE booking_id = v_booking_id AND method <> 'cash';

  UPDATE offers SET status = 'accepted' WHERE offer_id = p_offer_id;
  UPDATE offers SET status = 'rejected'
  WHERE request_id = v_request_id AND offer_id <> p_offer_id AND status = 'pending';
  UPDATE requests SET status = 'fulfilled' WHERE request_id = v_request_id;

  RETURN v_booking_id;
END $$;
