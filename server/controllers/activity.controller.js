const Activity = require('../models/Activity');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');

exports.getActivities = async (req, res) => {
  const { relatedId, relatedTo } = req.query;
  const filter = {};
  if (relatedId) filter.relatedId = relatedId;
  if (relatedTo) filter.relatedTo = relatedTo;

  const features = new APIFeatures(Activity.find(filter), req.query).sort().paginate();
  const activities = await features.query.populate('createdBy', 'firstName lastName avatar').populate('assignedTo', 'firstName lastName');
  res.json({ success: true, data: activities });
};

exports.createActivity = async (req, res) => {
  const activity = await Activity.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, data: activity });
};

exports.updateActivity = async (req, res, next) => {
  const activity = await Activity.findById(req.params.id);
  if (!activity) return next(new AppError('Activity not found.', 404));
  Object.assign(activity, req.body);
  if (req.body.isCompleted && !activity.completedAt) activity.completedAt = new Date();
  await activity.save();
  res.json({ success: true, data: activity });
};

exports.deleteActivity = async (req, res, next) => {
  const activity = await Activity.findById(req.params.id);
  if (!activity) return next(new AppError('Activity not found.', 404));
  activity.isActive = false; activity.deletedAt = new Date();
  await activity.save({ validateBeforeSave: false });
  res.json({ success: true, message: 'Activity deleted.' });
};

// Get upcoming tasks for current user
exports.getMyTasks = async (req, res) => {
  const tasks = await Activity.find({
    assignedTo: req.user._id,
    type: 'task',
    isCompleted: false,
    dueDate: { $gte: new Date() },
  }).sort('dueDate').populate('relatedId');
  res.json({ success: true, data: tasks });
};
