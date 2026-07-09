const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { requireRole } = require('../middleware/auth');

router.get('/', categoryController.listCategories);
router.post('/', requireRole('Admin'), categoryController.addCategory);
router.put('/:id', requireRole('Admin'), categoryController.updateCategory);
router.delete('/:id', requireRole('Admin'), categoryController.deleteCategory);

module.exports = router;
