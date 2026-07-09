const db = require('../config/db');

async function dailySales(req, res) {
  try {
    const [rows] = await db.promise().query(
      `SELECT DATE(created_at) AS date, SUM(grand_total) AS revenue, COUNT(*) AS bills
       FROM bills
       GROUP BY DATE(created_at)
       ORDER BY DATE(created_at) DESC LIMIT 30`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function monthlyRevenue(req, res) {
  try {
    const [rows] = await db.promise().query(
      `SELECT MONTH(created_at) AS month, YEAR(created_at) AS year, SUM(grand_total) AS revenue
       FROM bills
       GROUP BY YEAR(created_at), MONTH(created_at)
       ORDER BY YEAR(created_at) DESC, MONTH(created_at) DESC LIMIT 12`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function topProducts(req, res) {
  try {
    const [rows] = await db.promise().query(
      `SELECT bi.product_id, bi.product_name, SUM(bi.quantity) AS total_quantity, SUM(bi.line_total) AS revenue
       FROM bill_items bi
       GROUP BY bi.product_id, bi.product_name
       ORDER BY total_quantity DESC LIMIT 10`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function lowStock(req, res) {
  try {
    const [rows] = await db.promise().query(
      `SELECT p.id, p.name, p.quantity, p.barcode, c.name AS category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.quantity <= 10 AND p.status = 'Active'
       ORDER BY p.quantity ASC`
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

module.exports = { dailySales, monthlyRevenue, topProducts, lowStock, nearExpiry };
