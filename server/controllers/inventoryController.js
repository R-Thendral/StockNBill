const db = require('../config/db');

async function summary(req, res) {
  try {
    const [[{ current_stock }]] = await db.promise().query('SELECT SUM(quantity) AS current_stock FROM products');
    const [[{ low_stock }]] = await db.promise().query("SELECT COUNT(*) AS low_stock FROM products WHERE quantity <= 10 AND status = 'Active'");
    const [[{ out_of_stock }]] = await db.promise().query("SELECT COUNT(*) AS out_of_stock FROM products WHERE quantity = 0");
    const [[{ near_expiry }]] = await db.promise().query("SELECT COUNT(*) AS near_expiry FROM products WHERE expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)");
    const [[{ expired }]] = await db.promise().query("SELECT COUNT(*) AS expired FROM products WHERE expiry_date < CURDATE()");

    res.json({ current_stock, low_stock, out_of_stock, near_expiry, expired });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function history(req, res) {
  const { product_id, limit = 100 } = req.query;
  const conditions = [];
  const values = [];

  let sql = 'SELECT ih.*, p.name AS product_name FROM inventory_history ih JOIN products p ON p.id = ih.product_id WHERE 1=1';
  if (product_id) {
    sql += ' AND ih.product_id = ?';
    values.push(product_id);
  }
  sql += ' ORDER BY ih.created_at DESC LIMIT ?';
  values.push(Number(limit));

  try {
    const [rows] = await db.promise().query(sql, values);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function lowStock(req, res) {
  try {
    const [rows] = await db.promise().query(
      `SELECT p.id, p.name, p.quantity, p.barcode, p.expiry_date, c.name AS category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.quantity <= 10 AND p.status = 'Active' ORDER BY p.quantity ASC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function nearExpiry(req, res) {
  try {
    const [rows] = await db.promise().query(
      `SELECT p.id, p.name, p.quantity, p.barcode, p.expiry_date, DATEDIFF(p.expiry_date, CURDATE()) AS days_to_expiry
       FROM products p
       WHERE p.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
       ORDER BY p.expiry_date ASC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function expiredProducts(req, res) {
  try {
    const [rows] = await db.promise().query(
      `SELECT p.id, p.name, p.barcode, p.quantity, p.expiry_date, c.name AS category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.expiry_date < CURDATE() ORDER BY p.expiry_date DESC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = { summary, history, lowStock, nearExpiry, expiredProducts };
