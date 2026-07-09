const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

router.get('/daily', reportController.dailySales);
router.get('/monthly', reportController.monthlyRevenue);
router.get('/top-products', reportController.topProducts);
router.get('/low-stock', reportController.lowStock);
router.get('/near-expiry', reportController.nearExpiry);

module.exports = router;
