-- Buyer checkout. p_items is the cart sent by the app: [{"pid": 1, "qty": 2}, ...].
-- Creates the order, its items and its payment, and takes the quantities out of stock.
-- If any product is unavailable the whole call fails and nothing is saved. Returns order_id.
CREATE OR REPLACE FUNCTION sp_place_order(p_buyer_id INT, p_items JSONB, p_method VARCHAR)
RETURNS INT LANGUAGE plpgsql AS $$
DECLARE
  v_order_id INT;
  v_item     RECORD;
  v_name     VARCHAR;
  v_price    NUMERIC;
  v_stock    INT;
  v_listed      BOOLEAN;
  v_active      BOOLEAN;
  v_total       NUMERIC;
  v_item_status VARCHAR;
BEGIN

  -- Cash is paid on delivery, so a cash order starts as pending.
  IF p_method = 'cash' THEN
    v_item_status := 'pending';
    INSERT INTO product_orders (buyer_id, status) VALUES (p_buyer_id, 'pending')
    RETURNING order_id INTO v_order_id;
  ELSE
    v_item_status := 'paid';
    INSERT INTO product_orders (buyer_id, status) VALUES (p_buyer_id, 'paid')
    RETURNING order_id INTO v_order_id;
  END IF;

  -- jsonb_to_recordset turns the cart list into rows with a pid and a qty column.
  FOR v_item IN SELECT * FROM jsonb_to_recordset(p_items) AS cart(pid INT, qty INT) LOOP
    SELECT p.pname, p.price, p.stock_qty, p.is_listed, (u.account_status = 'active')
    INTO v_name, v_price, v_stock, v_listed, v_active
    FROM products p
    JOIN storefronts s ON s.store_id = p.store_id
    JOIN users u       ON u.user_id = s.owner_id
    WHERE p.pid = v_item.pid;

    IF v_name IS NULL THEN
      RAISE EXCEPTION 'A product in your cart no longer exists';
    END IF;
    IF NOT v_listed OR NOT v_active THEN
      RAISE EXCEPTION '“%” is no longer available for purchase', v_name;
    END IF;
    IF v_stock < v_item.qty THEN
      RAISE EXCEPTION 'Not enough stock for %', v_name;
    END IF;

    INSERT INTO order_items (order_id, pid, qty, unit_price, item_status)
    VALUES (v_order_id, v_item.pid, v_item.qty, v_price, v_item_status);

    UPDATE products SET stock_qty = stock_qty - v_item.qty WHERE pid = v_item.pid;
  END LOOP;

  SELECT SUM(qty * unit_price) INTO v_total FROM order_items WHERE order_id = v_order_id;

  IF p_method = 'cash' THEN
    INSERT INTO payments (kind, order_id, amount, method, status)
    VALUES ('order', v_order_id, v_total, p_method, 'pending');
  ELSE
    INSERT INTO payments (kind, order_id, amount, method, status, payment_date)
    VALUES ('order', v_order_id, v_total, p_method, 'paid', CURRENT_TIMESTAMP);
  END IF;

  RETURN v_order_id;
END $$;
