const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/recruitment.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('super_admin', 'hr_manager', 'hr_executive'));
router.get('/kanban', ctrl.getCandidatesKanban);
router.route('/').get(ctrl.getAllCandidates).post(ctrl.createCandidate);
router.route('/:id').get(ctrl.getCandidate).patch(ctrl.updateCandidate).delete(ctrl.deleteCandidate);

module.exports = router;
