const db = require('../config/db');

async function listCategories(req, res) {
  try {
    const [rows] = await db.promise().query('SELECT * FROM categories ORDER BY name');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function addCategory(req, res) {
  const { name, description, status } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Category name is required.' });
  }

  try {
    const [result] = await db.promise().query(
      'INSERT INTO categories(name, description, status) VALUES (?, ?, ?)',
      [name, description || '', status || 'Active']
    );
    res.json({ message: 'Category added.', id: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Category name already exists.' });
    }
    res.status(500).json({ error: error.message });
  }
}

async function updateCategory(req, res) {
  const { id } = req.params;
  const { name, description, status } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Category name is required.' });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE categories SET name = ?, description = ?, status = ? WHERE id = ?',
      [name, description || '', status || 'Active', id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Category not found.' });
    }
    res.json({ message: 'Category updated.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function deleteCategory(req, res) {
  const { id } = req.params;
  try {
    const [result] = await db.promise().query('DELETE FROM categories WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Category not found.' });
    }
    res.json({ message: 'Category deleted.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = { listCategories, addCategory, updateCategory, deleteCategory };
