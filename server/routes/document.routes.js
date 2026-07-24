const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/document.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.route('/').get(ctrl.getAll).post(authorize('super_admin', 'hr_manager', 'admin'), ctrl.createOne);
router.route('/:id').get(ctrl.getOne).patch(authorize('super_admin', 'hr_manager', 'admin'), ctrl.updateOne).delete(authorize('super_admin', 'hr_manager', 'admin'), ctrl.deleteOne);

module.exports = router;
