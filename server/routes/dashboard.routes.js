const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/dashboard.controller');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.getDashboardStats);
router.get('/stats', ctrl.getDashboardStats);

module.exports = router;
