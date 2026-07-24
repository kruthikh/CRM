const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/leave.controller');
const { protect, authorize } = require('../middleware/auth');

const hrRoles = ['super_admin', 'hr_manager'];

router.use(protect);

router.get('/', ctrl.getAllLeaves);
router.post('/', ctrl.applyLeave);
router.post('/admin-create', authorize(...hrRoles), ctrl.adminCreateLeave);
router.get('/balance', ctrl.getLeaveBalance);
router.route('/:id').get(ctrl.getLeave).patch(ctrl.updateLeave);
router.post('/:id/cancel', ctrl.cancelLeave);

router.use(authorize(...hrRoles));
router.post('/:id/approve', ctrl.approveLeave);
router.post('/:id/reject', ctrl.rejectLeave);

module.exports = router;
