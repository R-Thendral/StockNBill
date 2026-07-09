const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function listUsers(req, res) {
  try {
    const [rows] = await db.promise().query(
      `SELECT u.id, u.username, u.full_name, r.name AS role, u.status, u.created_at
       FROM users u
       JOIN roles r ON r.id = u.role_id
       ORDER BY u.created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function addUser(req, res) {
  const { username, password, full_name, role_id, status } = req.body;
  if (!username || !password || !full_name || !role_id) {
    return res.status(400).json({ error: 'Username, password, full name, and role are required.' });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.promise().query(
      'INSERT INTO users(username, password, full_name, role_id, status) VALUES(?, ?, ?, ?, ?)',
      [username, hashed, full_name, role_id, status || 'Active']
    );
    res.json({ message: 'User created.', id: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Username already exists.' });
    }
    res.status(500).json({ error: error.message });
  }
}

async function updateUser(req, res) {
  const { id } = req.params;
  const { username, password, full_name, role_id, status } = req.body;

  if (!username || !full_name || !role_id) {
    return res.status(400).json({ error: 'Username, full name, and role are required.' });
  }

  try {
    let query = 'UPDATE users SET username = ?, full_name = ?, role_id = ?, status = ?';
    const params = [username, full_name, role_id, status || 'Active'];
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      query += ', password = ?';
      params.push(hashed);
    }
    query += ' WHERE id = ?';
    params.push(id);

    const [result] = await db.promise().query(query, params);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ message: 'User updated.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function deleteUser(req, res) {
  const { id } = req.params;
  try {
    const [result] = await db.promise().query('DELETE FROM users WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ message: 'User deleted.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = { listUsers, addUser, updateUser, deleteUser };
