-- Complex: buyer checkout. p_items = [{"pid": 1, "qty": 2}, ...]. Returns order_id.
CREATE OR REPLACE FUNCTION sp_place_order(p_buyer_id INT, p_items JSONB, p_method VARCHAR)
RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
  v_order_id INT;
  v_total    NUMERIC(12,2);
  v_bad      TEXT;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart is empty' USING ERRCODE = 'P0001';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM buyers WHERE user_id = p_buyer_id) THEN
    RAISE EXCEPTION 'Buyer not found' USING ERRCODE = 'P0001';
  END IF;

  CREATE TEMP TABLE _cart ON COMMIT DROP AS
  SELECT (i->>'pid')::INT AS pid, SUM((i->>'qty')::INT) AS qty
  FROM jsonb_array_elements(p_items) i GROUP BY 1;

  PERFORM 1 FROM products p JOIN _cart c USING (pid) FOR UPDATE OF p;

  SELECT string_agg(COALESCE(p.pname, 'unknown product'), ', ') INTO v_bad
  FROM _cart c LEFT JOIN products p USING (pid)
  WHERE p.pid IS NULL OR NOT p.is_listed OR p.stock_qty < c.qty OR c.qty <= 0;
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'Unavailable or insufficient stock: %', v_bad USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO product_orders (buyer_id, status) VALUES (p_buyer_id, 'paid') RETURNING order_id INTO v_order_id;

  INSERT INTO order_items (order_id, pid, qty, unit_price)
  SELECT v_order_id, c.pid, c.qty, p.price FROM _cart c JOIN products p USING (pid);

  UPDATE products p SET stock_qty = p.stock_qty - c.qty FROM _cart c WHERE c.pid = p.pid;

  SELECT SUM(qty * unit_price) INTO v_total FROM order_items WHERE order_id = v_order_id;
  INSERT INTO payments (kind, order_id, amount, method, status, payment_date)
  VALUES ('order', v_order_id, v_total, p_method,
          CASE WHEN p_method = 'cash' THEN 'pending' ELSE 'paid' END,
          CASE WHEN p_method = 'cash' THEN NULL ELSE now() END);

  DROP TABLE _cart;
  RETURN v_order_id;
END $$;
