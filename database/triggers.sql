USE stocknbill;

DELIMITER $$

CREATE TRIGGER trg_before_insert_bill_item
BEFORE INSERT ON bill_items
FOR EACH ROW
BEGIN
  DECLARE available INT;
  DECLARE prod_status ENUM('Active','Inactive','Out of Stock');
  DECLARE prod_expiry DATE;

  SELECT quantity, status, expiry_date INTO available, prod_status, prod_expiry FROM products WHERE id = NEW.product_id FOR UPDATE;

  IF prod_status <> 'Active' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cannot sell inactive or out of stock product.';
  END IF;

  IF prod_expiry < CURDATE() THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'This product has expired and cannot be sold.';
  END IF;

  IF NEW.quantity <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Quantity must be greater than zero.';
  END IF;

  IF available < NEW.quantity THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock for the requested product.';
  END IF;
END$$

CREATE TRIGGER trg_after_insert_bill_item
AFTER INSERT ON bill_items
FOR EACH ROW
BEGIN
  DECLARE previous_qty INT;
  DECLARE new_qty INT;

  SELECT quantity INTO previous_qty FROM products WHERE id = NEW.product_id;
  SET new_qty = previous_qty - NEW.quantity;

  UPDATE products SET quantity = new_qty WHERE id = NEW.product_id;

  INSERT INTO inventory_logs(product_id, change_type, quantity_change, previous_quantity, new_quantity, note)
  VALUES(NEW.product_id, 'Sale', -NEW.quantity, previous_qty, new_qty, CONCAT('Sold in bill item ', NEW.id));
END$$

CREATE TRIGGER trg_after_update_product_quantity
AFTER UPDATE ON products
FOR EACH ROW
BEGIN
  IF NEW.quantity = 0 AND NEW.status <> 'Out of Stock' THEN
    UPDATE products SET status = 'Out of Stock' WHERE id = NEW.id;
  END IF;
END$$

CREATE TRIGGER trg_after_insert_inventory_logs
AFTER INSERT ON inventory_logs
FOR EACH ROW
BEGIN
  INSERT INTO inventory_history(product_id, event_type, quantity, reference_id, note)
  VALUES(NEW.product_id, 'Stock Out', NEW.quantity_change, NEW.id, NEW.note);
END$$

DELIMITER ;
