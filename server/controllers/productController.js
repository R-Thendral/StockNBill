const db = require('../config/db');

async function listProducts(req, res) {
  const { page = 1, limit = 50, status, category, search } = req.query;
  const offset = (page - 1) * limit;
  const filters = [];
  const values = [];

  let sql = `SELECT p.*, c.name AS category_name, s.supplier_name FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    LEFT JOIN suppliers s ON s.id = p.supplier_id
    WHERE 1=1`;

  if (status) {
    sql += ' AND p.status = ?';
    values.push(status);
  }
  if (category) {
    sql += ' AND c.name = ?';
    values.push(category);
  }
  if (search) {
    sql += ' AND (p.name LIKE ? OR p.barcode LIKE ? OR p.brand LIKE ?)';
    values.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  sql += ' ORDER BY p.updated_at DESC LIMIT ? OFFSET ?';
  values.push(Number(limit), Number(offset));

  try {
    const [rows] = await db.promise().query(sql, values);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getProduct(req, res) {
  const { id } = req.params;
  try {
    const [rows] = await db.promise().query(
      `SELECT p.*, c.name AS category_name, s.supplier_name FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       LEFT JOIN suppliers s ON s.id = p.supplier_id
       WHERE p.id = ?`,
      [id]
    );
    const product = rows[0];
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function addProduct(req, res) {
  const {
    barcode,
    name,
    category_id,
    brand,
    supplier_id,
    purchase_price,
    selling_price,
    quantity,
    manufacturing_date,
    expiry_date,
    gst_percentage,
    description,
    status
  } = req.body;

  if (!barcode || !name || !category_id || !selling_price || !quantity) {
    return res.status(400).json({ error: 'Barcode, name, category, selling price, and quantity are required.' });
  }

  try {
    const [result] = await db.promise().query(
      `INSERT INTO products(barcode, name, category_id, brand, supplier_id, purchase_price, selling_price, quantity, manufacturing_date, expiry_date, gst_percentage, description, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [barcode, name, category_id, brand, supplier_id || null, purchase_price || 0, selling_price, quantity, manufacturing_date || null, expiry_date || null, gst_percentage || 0, description || '', status || 'Active']
    );
    res.json({ message: 'Product added.', id: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Duplicate barcode entry.' });
    }
    res.status(500).json({ error: error.message });
  }
}

async function updateProduct(req, res) {
  const { id } = req.params;
  const updates = req.body;

  try {
    const [result] = await db.promise().query(
      `UPDATE products SET barcode = ?, name = ?, category_id = ?, brand = ?, supplier_id = ?, purchase_price = ?, selling_price = ?, quantity = ?, manufacturing_date = ?, expiry_date = ?, gst_percentage = ?, description = ?, status = ?
       WHERE id = ?`,
      [
        updates.barcode,
        updates.name,
        updates.category_id,
        updates.brand,
        updates.supplier_id || null,
        updates.purchase_price || 0,
        updates.selling_price,
        updates.quantity,
        updates.manufacturing_date || null,
        updates.expiry_date || null,
        updates.gst_percentage || 0,
        updates.description || '',
        updates.status || 'Active',
        id
      ]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json({ message: 'Product updated.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function deleteProduct(req, res) {
  const { id } = req.params;
  try {
    const [result] = await db.promise().query('DELETE FROM products WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json({ message: 'Product removed.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function searchProducts(req, res) {
  const { q } = req.query;
  try {
    const [rows] = await db.promise().query(
      `SELECT id, barcode, name, selling_price, quantity, expiry_date, gst_percentage FROM products
       WHERE name LIKE ? OR barcode LIKE ? ORDER BY name LIMIT 30`,
      [`%${q}%`, `%${q}%`]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = { listProducts, getProduct, addProduct, updateProduct, deleteProduct, searchProducts };
