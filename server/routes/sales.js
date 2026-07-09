const express = require('express');
const router = express.Router();
const salesController = require('../controllers/salesController');

router.get('/today', salesController.todaySales);
router.get('/date', salesController.salesByDate);
router.get('/:id', salesController.getBillDetails);
router.get('/', salesController.searchBills);

module.exports = router;
