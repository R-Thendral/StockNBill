const db = require('../config/db');

async function todaySales(req, res) {
  try {
    const [rows] = await db.promise().query(
      `SELECT b.id, b.bill_number, b.customer_name, b.grand_total, b.payment_method, b.created_at, u.full_name AS cashier
       FROM bills b
       JOIN users u ON u.id = b.user_id
       WHERE DATE(b.created_at) = CURDATE()
       ORDER BY b.created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function salesByDate(req, res) {
  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ error: 'Date is required.' });
  }

  try {
    const [rows] = await db.promise().query(
      `SELECT b.id, b.bill_number, b.customer_name, b.grand_total, b.payment_method, b.created_at, u.full_name AS cashier
       FROM bills b
       JOIN users u ON u.id = b.user_id
       WHERE DATE(b.created_at) = ? ORDER BY b.created_at DESC`,
      [date]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getBillDetails(req, res) {
  const { id } = req.params;
  try {
    const [[bill]] = await db.promise().query('SELECT b.*, u.full_name AS cashier FROM bills b JOIN users u ON u.id = b.user_id WHERE b.id = ?', [id]);
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found.' });
    }
    const [items] = await db.promise().query('SELECT * FROM bill_items WHERE bill_id = ?', [id]);
    res.json({ bill, items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function searchBills(req, res) {
  const { q } = req.query;
  try {
    const [rows] = await db.promise().query(
      `SELECT b.id, b.bill_number, b.customer_name, b.grand_total, b.payment_method, b.created_at, u.full_name AS cashier
       FROM bills b
       JOIN users u ON u.id = b.user_id
       WHERE b.bill_number LIKE ? OR b.customer_name LIKE ?
       ORDER BY b.created_at DESC LIMIT 100`,
      [`%${q || ''}%`, `%${q || ''}%`]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = { todaySales, salesByDate, getBillDetails, searchBills };
