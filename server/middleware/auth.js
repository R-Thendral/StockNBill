const db = require('../config/db');

async function requireLogin(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  res.status(401).json({ error: 'Unauthorized. Please login.' });
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === role) {
      return next();
    }
    res.status(403).json({ error: 'Forbidden. Insufficient permissions.' });
  };
}

module.exports = { requireLogin, requireRole };
