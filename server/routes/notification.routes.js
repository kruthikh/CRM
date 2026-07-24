const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/notification.controller');
const { protect, authorize } = require('../middleware/auth');

const hrRoles = ['super_admin', 'hr_manager', 'hr_executive'];

router.use(protect);

router.get('/', ctrl.getMyNotifications);
router.patch('/mark-all-read', ctrl.markAllRead);
router.patch('/:id/read', ctrl.markAsRead);
router.get('/:id', ctrl.getOne);
router.post('/', authorize(...hrRoles), ctrl.createOne);
router.patch('/:id', authorize(...hrRoles), ctrl.updateOne);
router.delete('/:id', authorize(...hrRoles), ctrl.deleteOne);

module.exports = router;
