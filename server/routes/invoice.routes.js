const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/invoice.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('super_admin', 'sales_manager', 'sales_executive'));
router.get('/revenue-report', ctrl.getRevenueReport);
router.route('/').get(ctrl.getAllInvoices).post(ctrl.createInvoice);
router.route('/:id').get(ctrl.getInvoice).patch(ctrl.updateInvoice).delete(ctrl.deleteInvoice);
router.post('/:id/payments', ctrl.logPayment);
router.get('/:id/pdf', ctrl.generatePdf);
module.exports = router;
