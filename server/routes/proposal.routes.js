const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/proposal.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('super_admin', 'sales_manager', 'sales_executive'));
router.route('/').get(ctrl.getAllProposals).post(ctrl.createProposal);
router.route('/:id').get(ctrl.getProposal).patch(ctrl.updateProposal).delete(ctrl.deleteProposal);
router.get('/:id/pdf', ctrl.generatePdf);
module.exports = router;
