const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/attendance.controller');
const { protect, authorize } = require('../middleware/auth');

const hrRoles = ['super_admin', 'hr_manager', 'hr_executive'];

router.use(protect);

router.get('/my-attendance', ctrl.getMyAttendance);
router.post('/check-in', ctrl.checkIn);
router.post('/check-out', ctrl.checkOut);

router.use(authorize(...hrRoles));
router.get('/', ctrl.getAttendance);
router.post('/', ctrl.createAttendance);
router.get('/summary', ctrl.getMonthlySummary);
router.route('/:id').patch(ctrl.updateAttendance).delete(ctrl.deleteAttendance);

module.exports = router;
