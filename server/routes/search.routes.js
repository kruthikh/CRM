const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/search.controller');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.globalSearch);

module.exports = router;
