-- Simple: buyer cancels an order before shipping; restores stock and refunds.
CREATE OR REPLACE PROCEDURE sp_cancel_order(p_buyer_id INT, p_order_id INT)
LANGUAGE plpgsql AS $$
DECLARE v_status VARCHAR;
BEGIN
  SELECT status INTO v_status FROM product_orders
  WHERE order_id = p_order_id AND buyer_id = p_buyer_id FOR UPDATE;

  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Order not found' USING ERRCODE = 'P0001';
  ELSIF v_status NOT IN ('pending','paid') THEN
    RAISE EXCEPTION 'Order can no longer be cancelled (status: %)', v_status USING ERRCODE = 'P0001';
  END IF;

  UPDATE product_orders SET status = 'cancelled' WHERE order_id = p_order_id;

  UPDATE products p SET stock_qty = p.stock_qty + oi.qty
  FROM order_items oi WHERE oi.order_id = p_order_id AND oi.pid = p.pid;

  UPDATE payments SET status = CASE WHEN status = 'paid' THEN 'refunded' ELSE status END
  WHERE order_id = p_order_id;
END $$;
