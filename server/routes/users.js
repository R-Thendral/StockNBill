const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { requireRole } = require('../middleware/auth');

router.get('/', requireRole('Admin'), userController.listUsers);
router.post('/', requireRole('Admin'), userController.addUser);
router.put('/:id', requireRole('Admin'), userController.updateUser);
router.delete('/:id', requireRole('Admin'), userController.deleteUser);

module.exports = router;
