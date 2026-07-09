const db = require('../config/db');

async function listSuppliers(req, res) {
  try {
    const [rows] = await db.promise().query('SELECT * FROM suppliers ORDER BY supplier_name');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function addSupplier(req, res) {
  const { supplier_name, contact_person, phone, email, address, status } = req.body;
  if (!supplier_name) {
    return res.status(400).json({ error: 'Supplier name is required.' });
  }

  try {
    const [result] = await db.promise().query(
      'INSERT INTO suppliers(supplier_name, contact_person, phone, email, address, status) VALUES (?, ?, ?, ?, ?, ?)',
      [supplier_name, contact_person || '', phone || '', email || '', address || '', status || 'Active']
    );
    res.json({ message: 'Supplier added.', id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function updateSupplier(req, res) {
  const { id } = req.params;
  const { supplier_name, contact_person, phone, email, address, status } = req.body;

  if (!supplier_name) {
    return res.status(400).json({ error: 'Supplier name is required.' });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE suppliers SET supplier_name = ?, contact_person = ?, phone = ?, email = ?, address = ?, status = ? WHERE id = ?',
      [supplier_name, contact_person || '', phone || '', email || '', address || '', status || 'Active', id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Supplier not found.' });
    }
    res.json({ message: 'Supplier updated.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function deleteSupplier(req, res) {
  const { id } = req.params;
  try {
    const [result] = await db.promise().query('DELETE FROM suppliers WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Supplier not found.' });
    }
    res.json({ message: 'Supplier deleted.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = { listSuppliers, addSupplier, updateSupplier, deleteSupplier };
