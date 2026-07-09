const db = require('../config/db');

async function generateBill(req, res) {
  const { customer_name, payment_method, items } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'At least one billing item is required.' });
  }

  try {
    const conn = await db.promise().getConnection();
    try {
      const itemData = JSON.stringify(items.map(item => ({
        product_id: Number(item.product_id),
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        gst_percentage: Number(item.gst_percentage)
      })));

      await conn.query('CALL GenerateBill(?, ?, ?, ?, @bill_id, @error_message)', [
        req.session.user.id,
        customer_name || null,
        payment_method || 'Cash',
        itemData
      ]);
      const [[output]] = await conn.query('SELECT @bill_id AS bill_id, @error_message AS error_message');
      conn.release();

      if (output.error_message) {
        return res.status(400).json({ error: output.error_message });
      }
      res.json({ message: 'Bill generated successfully.', bill_id: output.bill_id });
    } catch (error) {
      conn.release();
      throw error;
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getInvoice(req, res) {
  const { id } = req.params;
  try {
    const [[bill]] = await db.promise().query(
      `SELECT b.*, u.full_name AS cashier FROM bills b JOIN users u ON u.id = b.user_id WHERE b.id = ?`,
      [id]
    );
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found.' });
    }
    const [items] = await db.promise().query('SELECT * FROM bill_items WHERE bill_id = ?', [id]);
    res.json({ bill, items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function billItems(req, res) {
  const { billId } = req.params;
  try {
    const [rows] = await db.promise().query('SELECT * FROM bill_items WHERE bill_id = ?', [billId]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = { generateBill, getInvoice, billItems };
