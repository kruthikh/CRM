const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/recruitment.controller');
const { protect, authorize } = require('../middleware/auth');

router.get('/public', ctrl.getPublicJobPostings);

router.use(protect, authorize('super_admin', 'hr_manager', 'hr_executive'));
router.route('/').get(ctrl.getAllJobPostings).post(ctrl.createJobPosting);
router.route('/:id').patch(ctrl.updateJobPosting).delete(ctrl.deleteJobPosting);

module.exports = router;
