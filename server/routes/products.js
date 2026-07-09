const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { requireRole } = require('../middleware/auth');

router.get('/', productController.listProducts);
router.get('/:id', productController.getProduct);
router.post('/', requireRole('Admin'), productController.addProduct);
router.put('/:id', requireRole('Admin'), productController.updateProduct);
router.delete('/:id', requireRole('Admin'), productController.deleteProduct);
router.get('/search/query', productController.searchProducts);

module.exports = router;
