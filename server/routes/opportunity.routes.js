const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/opportunity.controller');
const { protect, authorize } = require('../middleware/auth');

const salesRoles = ['super_admin', 'sales_manager', 'sales_executive'];
router.use(protect, authorize(...salesRoles));
router.get('/kanban', ctrl.getOpportunitiesKanban);
router.route('/').get(ctrl.getAllOpportunities).post(ctrl.createOpportunity);
router.route('/:id').get(ctrl.getOpportunity).patch(ctrl.updateOpportunity).delete(ctrl.deleteOpportunity);
module.exports = router;
