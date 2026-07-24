const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/activity.controller');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/my-tasks', ctrl.getMyTasks);
router.route('/').get(ctrl.getActivities).post(ctrl.createActivity);
router.route('/:id').patch(ctrl.updateActivity).delete(ctrl.deleteActivity);
module.exports = router;
