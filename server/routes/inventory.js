const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

router.get('/summary', inventoryController.summary);
router.get('/history', inventoryController.history);
router.get('/low-stock', inventoryController.lowStock);
router.get('/near-expiry', inventoryController.nearExpiry);
router.get('/expired', inventoryController.expiredProducts);

module.exports = router;
