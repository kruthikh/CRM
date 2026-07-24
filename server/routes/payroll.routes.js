const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/payroll.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/my-payslips', ctrl.getMyPayslips);
router.get('/:id', ctrl.getPayroll);
router.get('/:id/payslip', ctrl.generatePayslip);

router.use(authorize('super_admin', 'hr_manager'));
router.route('/').get(ctrl.getAllPayroll);
router.post('/run', ctrl.runPayroll);
router.patch('/:id', ctrl.updatePayroll);
router.post('/:id/approve', ctrl.approvePayroll);

module.exports = router;
