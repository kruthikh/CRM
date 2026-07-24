const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/lead.controller');
const { protect, authorize } = require('../middleware/auth');
const { uploadCSV } = require('../config/cloudinary');

const salesRoles = ['super_admin', 'sales_manager', 'sales_executive'];

router.use(protect, authorize(...salesRoles));

router.get('/kanban', ctrl.getLeadsKanban);
router.post('/import', uploadCSV.single('file'), ctrl.importLeads);
router.route('/').get(ctrl.getAllLeads).post(ctrl.createLead);
router.route('/:id').get(ctrl.getLead).patch(ctrl.updateLead).delete(ctrl.deleteLead);
router.post('/:id/convert', ctrl.convertLead);

module.exports = router;
