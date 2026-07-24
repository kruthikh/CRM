const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/employee.controller');
const { protect, authorize } = require('../middleware/auth');

const hrRoles = ['super_admin', 'hr_manager', 'hr_executive'];

router.use(protect);
router.get('/my-profile', ctrl.getMyProfile);
router.get('/headcount', authorize(...hrRoles), ctrl.getHeadcountReport);
router.route('/').get(authorize(...hrRoles), ctrl.getAllEmployees).post(authorize(...hrRoles), ctrl.createEmployee);
router.route('/:id').get(ctrl.getEmployee).patch(authorize(...hrRoles), ctrl.updateEmployee).delete(authorize('super_admin', 'hr_manager'), ctrl.deleteEmployee);
router.patch('/:id/onboarding', authorize(...hrRoles), ctrl.updateOnboarding);

module.exports = router;
