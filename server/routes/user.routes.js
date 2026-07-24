const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('super_admin'));

router.route('/').get(ctrl.getAllUsers).post(ctrl.createUser);
router.route('/:id').get(ctrl.getUser).patch(ctrl.updateUser).delete(ctrl.deleteUser);
router.patch('/:id/reset-password', ctrl.resetUserPassword);

module.exports = router;
