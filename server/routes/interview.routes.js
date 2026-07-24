const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/recruitment.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('super_admin', 'hr_manager', 'hr_executive'));
router.route('/').post(ctrl.scheduleInterview);
router.route('/:id').patch(ctrl.updateInterview);
router.post('/:id/feedback', ctrl.submitInterviewFeedback);

module.exports = router;
