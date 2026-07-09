USE stocknbill;

DELIMITER $$

DROP PROCEDURE IF EXISTS GenerateBill$$
CREATE PROCEDURE GenerateBill(
  IN p_user_id INT,
  IN p_customer_name VARCHAR(120),
  IN p_payment_method ENUM('Cash','Card','UPI','Wallet'),
  IN p_item_data JSON,
  OUT p_bill_id INT,
  OUT p_error_message VARCHAR(255)
)
BEGIN
  DECLARE item_index INT DEFAULT 0;
  DECLARE item_count INT DEFAULT JSON_LENGTH(p_item_data);
  DECLARE prod_id INT;
  DECLARE prod_name VARCHAR(180);
  DECLARE qty INT;
  DECLARE unit_price DECIMAL(10,2);
  DECLARE gst_percent DECIMAL(5,2);
  DECLARE prod_expiry DATE;
  DECLARE subtotal DECIMAL(12,2) DEFAULT 0.00;
  DECLARE gst_total DECIMAL(12,2) DEFAULT 0.00;
  DECLARE bill_number VARCHAR(80);
  DECLARE current_gst DECIMAL(12,2) DEFAULT 0.00;
  DECLARE current_line DECIMAL(12,2);
  DECLARE current_product_qty INT;
  DECLARE current_product_status ENUM('Active','Inactive','Out of Stock');

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    SET p_error_message = 'Database error occurred. Transaction rolled back.';
  END;

  SET p_error_message = NULL;
  SET p_bill_id = NULL;
  SET bill_number = CONCAT('BILL-', DATE_FORMAT(NOW(), '%Y%m%d%H%i%s'));

  proc_validate: BEGIN
    SET item_index = 0;
    WHILE item_index < item_count DO
      SET prod_id = JSON_EXTRACT(p_item_data, CONCAT('$[', item_index, '].product_id'));
      SET qty = JSON_EXTRACT(p_item_data, CONCAT('$[', item_index, '].quantity'));
      SET unit_price = JSON_EXTRACT(p_item_data, CONCAT('$[', item_index, '].unit_price'));
      SET gst_percent = JSON_EXTRACT(p_item_data, CONCAT('$[', item_index, '].gst_percentage'));

      SELECT name, expiry_date, quantity, status INTO prod_name, prod_expiry, current_product_qty, current_product_status FROM products WHERE id = prod_id FOR UPDATE;

      IF current_product_status <> 'Active' THEN
        SET p_error_message = 'Cannot sell inactive or out of stock product.';
        LEAVE proc_validate;
      END IF;

      IF prod_expiry IS NOT NULL AND prod_expiry < CURDATE() THEN
        SET p_error_message = 'This product has expired and cannot be sold.';
        LEAVE proc_validate;
      END IF;

      IF qty <= 0 OR current_product_qty < qty THEN
        SET p_error_message = CONCAT('Insufficient stock for product: ', prod_name);
        LEAVE proc_validate;
      END IF;

      SET current_gst = ROUND((unit_price * qty * gst_percent) / 100, 2);
      SET current_line = ROUND((unit_price * qty) + current_gst, 2);
      SET subtotal = subtotal + (unit_price * qty);
      SET gst_total = gst_total + current_gst;

      SET item_index = item_index + 1;
    END WHILE;

    IF p_error_message IS NOT NULL THEN
      LEAVE proc_validate;
    END IF;

    START TRANSACTION;

    INSERT INTO bills(bill_number, user_id, customer_name, payment_method, total_amount, gst_amount, grand_total)
    VALUES(bill_number, p_user_id, p_customer_name, p_payment_method, subtotal, gst_total, subtotal + gst_total);

    SET p_bill_id = LAST_INSERT_ID();

    SET item_index = 0;
    WHILE item_index < item_count DO
      SET prod_id = JSON_EXTRACT(p_item_data, CONCAT('$[', item_index, '].product_id'));
      SET qty = JSON_EXTRACT(p_item_data, CONCAT('$[', item_index, '].quantity'));
      SET unit_price = JSON_EXTRACT(p_item_data, CONCAT('$[', item_index, '].unit_price'));
      SET gst_percent = JSON_EXTRACT(p_item_data, CONCAT('$[', item_index, '].gst_percentage'));

      SELECT name, expiry_date, quantity INTO prod_name, prod_expiry, current_product_qty FROM products WHERE id = prod_id FOR UPDATE;
      SET current_gst = ROUND((unit_price * qty * gst_percent) / 100, 2);
      SET current_line = ROUND((unit_price * qty) + current_gst, 2);

      INSERT INTO bill_items(bill_id, product_id, product_name, quantity, unit_price, gst_percentage, gst_amount, line_total, expiry_date)
      VALUES(p_bill_id, prod_id, prod_name, qty, unit_price, gst_percent, current_gst, current_line, prod_expiry);

      UPDATE products SET quantity = quantity - qty WHERE id = prod_id;

      SET item_index = item_index + 1;
    END WHILE;

    INSERT INTO payments(bill_id, payment_method, amount) VALUES(p_bill_id, p_payment_method, subtotal + gst_total);

    COMMIT;
  END proc_validate;
END$$

DROP PROCEDURE IF EXISTS GetDailySales$$
CREATE PROCEDURE GetDailySales(IN p_date DATE)
BEGIN
  SELECT b.id, b.bill_number, b.customer_name, b.payment_method, b.total_amount, b.gst_amount, b.grand_total, b.created_at, u.full_name AS cashier
  FROM bills b
  JOIN users u ON u.id = b.user_id
  WHERE DATE(b.created_at) = p_date
  ORDER BY b.created_at DESC;
END$$

DROP PROCEDURE IF EXISTS GetMonthlySales$$
CREATE PROCEDURE GetMonthlySales(IN p_month INT, IN p_year INT)
BEGIN
  SELECT DATE(b.created_at) AS sale_date, SUM(b.grand_total) AS revenue, COUNT(*) AS bills_count
  FROM bills b
  WHERE MONTH(b.created_at) = p_month AND YEAR(b.created_at) = p_year
  GROUP BY DATE(b.created_at)
  ORDER BY DATE(b.created_at);
END$$

DROP PROCEDURE IF EXISTS GetLowStockProducts$$
CREATE PROCEDURE GetLowStockProducts()
BEGIN
  SELECT p.id, p.name, p.barcode, p.quantity, p.selling_price, c.name AS category, p.expiry_date
  FROM products p
  JOIN categories c ON c.id = p.category_id
  WHERE p.quantity <= 10 AND p.status = 'Active'
  ORDER BY p.quantity ASC;
END$$

DELIMITER ;
