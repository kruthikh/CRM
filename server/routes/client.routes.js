const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/client.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('super_admin', 'sales_manager', 'sales_executive'));
router.get('/expiring-contracts', ctrl.getExpiringContracts);
router.route('/').get(ctrl.getAllClients).post(ctrl.createClient);
router.route('/:id').get(ctrl.getClient).patch(ctrl.updateClient).delete(ctrl.deleteClient);
module.exports = router;
