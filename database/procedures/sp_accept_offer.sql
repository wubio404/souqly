-- Complex: business owner accepts an offer on their open request. Books the offered slots at the
-- proposed price, confirms the booking (the workshop owner already agreed by making the offer),
-- rejects the other pending offers and marks the request fulfilled. Returns booking_id.
CREATE OR REPLACE FUNCTION sp_accept_offer(p_bo_id INT, p_offer_id INT, p_method VARCHAR DEFAULT 'card')
RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
  o            offers%ROWTYPE;
  v_request_id INT;
  v_booking_id INT;
BEGIN
  SELECT r.request_id INTO v_request_id
  FROM offers f JOIN requests r ON r.request_id = f.request_id
  WHERE f.offer_id = p_offer_id AND r.business_owner_id = p_bo_id;
  IF v_request_id IS NULL THEN
    RAISE EXCEPTION 'Offer not found' USING ERRCODE = 'P0001';
  END IF;

  PERFORM 1 FROM requests WHERE request_id = v_request_id AND status = 'open' FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'This request is no longer open' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO o FROM offers WHERE offer_id = p_offer_id FOR UPDATE;
  IF o.status <> 'pending' THEN
    RAISE EXCEPTION 'This offer is no longer pending (status: %)', o.status USING ERRCODE = 'P0001';
  END IF;

  v_booking_id := sp_book_equipment(p_bo_id, o.eid, o.proposed_start, o.proposed_end, p_method,
                                    o.offer_id, o.proposed_price_per_hour);

  UPDATE bookings SET status = 'accepted' WHERE booking_id = v_booking_id;
  UPDATE payments SET status = 'paid', payment_date = now()
  WHERE booking_id = v_booking_id AND method <> 'cash';

  UPDATE offers SET status = 'accepted' WHERE offer_id = p_offer_id;
  UPDATE offers SET status = 'rejected'
  WHERE request_id = v_request_id AND offer_id <> p_offer_id AND status = 'pending';
  UPDATE requests SET status = 'fulfilled' WHERE request_id = v_request_id;

  RETURN v_booking_id;
END $$;
