const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
const { requireRole } = require('../middleware/auth');

router.get('/', supplierController.listSuppliers);
router.post('/', requireRole('Admin'), supplierController.addSupplier);
router.put('/:id', requireRole('Admin'), supplierController.updateSupplier);
router.delete('/:id', requireRole('Admin'), supplierController.deleteSupplier);

module.exports = router;
