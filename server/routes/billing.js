const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');
const { requireLogin } = require('../middleware/auth');

function requireCashierOrAdmin(req, res, next) {
  if (req.session && req.session.user && (req.session.user.role === 'Cashier' || req.session.user.role === 'Admin')) {
    return next();
  }
  res.status(403).json({ error: 'Forbidden. Cashier or Admin access required.' });
}

router.post('/generate', requireCashierOrAdmin, billingController.generateBill);
router.get('/invoice/:id', requireLogin, billingController.getInvoice);
router.get('/bill-items/:billId', requireLogin, billingController.billItems);

module.exports = router;
