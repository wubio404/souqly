-- Buyer cancels an order before it is shipped: puts the stock back and refunds a paid payment.
CREATE OR REPLACE PROCEDURE sp_cancel_order(p_buyer_id INT, p_order_id INT)
LANGUAGE plpgsql AS $$
DECLARE
  v_status VARCHAR;
BEGIN
  SELECT status INTO v_status
  FROM product_orders
  WHERE order_id = p_order_id AND buyer_id = p_buyer_id;

  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Order not found';
  END IF;
  IF v_status NOT IN ('pending', 'paid') THEN
    RAISE EXCEPTION 'This order can no longer be cancelled';
  END IF;
  IF EXISTS (SELECT 1 FROM order_items WHERE order_id = p_order_id AND item_status IN ('shipped', 'delivered')) THEN
    RAISE EXCEPTION 'This order can no longer be cancelled because some items have already shipped';
  END IF;

  UPDATE order_items SET item_status = 'cancelled', delivered_at = NULL WHERE order_id = p_order_id;
  UPDATE product_orders SET status = 'cancelled', delivered_at = NULL WHERE order_id = p_order_id;

  -- Give back the stock of every product in the order.
  UPDATE products
  SET stock_qty = stock_qty + (SELECT oi.qty FROM order_items oi
                               WHERE oi.order_id = p_order_id AND oi.pid = products.pid)
  WHERE pid IN (SELECT pid FROM order_items WHERE order_id = p_order_id);

  UPDATE payments SET status = 'refunded' WHERE order_id = p_order_id AND status = 'paid';
END $$;
