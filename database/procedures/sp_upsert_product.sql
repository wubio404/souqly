-- Simple: business owner adds (p_pid NULL) or edits a product in one of their own storefronts. Returns pid.
CREATE OR REPLACE FUNCTION sp_upsert_product(
  p_owner_id INT, p_store_id INT, p_pid INT, p_pname VARCHAR, p_type VARCHAR, p_weight NUMERIC,
  p_description TEXT, p_price NUMERIC, p_stock_qty INT, p_is_listed BOOLEAN DEFAULT true)
RETURNS INT LANGUAGE plpgsql AS $$
DECLARE v_pid INT;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM storefronts WHERE store_id = p_store_id AND owner_id = p_owner_id) THEN
    RAISE EXCEPTION 'Storefront not found' USING ERRCODE = 'P0001';
  END IF;

  IF p_pid IS NULL THEN
    INSERT INTO products (store_id, pname, type, weight, description, price, stock_qty, is_listed)
    VALUES (p_store_id, p_pname, p_type, p_weight, p_description, p_price, p_stock_qty, p_is_listed)
    RETURNING pid INTO v_pid;
  ELSE
    UPDATE products
    SET pname = p_pname, type = p_type, weight = p_weight, description = p_description,
        price = p_price, stock_qty = p_stock_qty, is_listed = p_is_listed
    WHERE pid = p_pid AND store_id = p_store_id
    RETURNING pid INTO v_pid;
    IF v_pid IS NULL THEN
      RAISE EXCEPTION 'Product not found' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  RETURN v_pid;
END $$;
