const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/performance.controller');
const { protect, authorize } = require('../middleware/auth');

const hrRoles = ['super_admin', 'hr_manager', 'hr_executive'];

router.use(protect);
router.route('/').get(ctrl.getAll).post(authorize(...hrRoles), ctrl.createOne);
router.route('/:id').get(ctrl.getOne).patch(authorize(...hrRoles), ctrl.updateOne).delete(authorize(...hrRoles), ctrl.deleteOne);

module.exports = router;
