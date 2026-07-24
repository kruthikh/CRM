const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');

exports.getMyNotifications = async (req, res) => {
  const features = new APIFeatures(
    Notification.find({ recipient: req.user._id }),
    req.query
  ).sort().paginate();
  const data = await features.query;
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  res.json({ success: true, data, unreadCount });
};

exports.getOne = async (req, res, next) => {
  const data = await Notification.findOne({ _id: req.params.id, recipient: req.user._id });
  if (!data) return next(new AppError('Notification not found.', 404));
  res.json({ success: true, data });
};

exports.markAsRead = async (req, res, next) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true, readAt: new Date() },
    { new: true }
  );
  if (!notification) return next(new AppError('Notification not found.', 404));
  res.json({ success: true, data: notification });
};

exports.markAllRead = async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true, readAt: new Date() }
  );
  res.json({ success: true, message: 'All notifications marked as read.' });
};

exports.createOne = async (req, res, next) => {
  if (!req.body.recipient) {
    return next(new AppError('Recipient is required.', 400));
  }
  const data = await Notification.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, data });
};

exports.updateOne = async (req, res, next) => {
  const data = await Notification.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!data) return next(new AppError('Notification not found.', 404));
  res.json({ success: true, data });
};

exports.deleteOne = async (req, res, next) => {
  const data = await Notification.findByIdAndDelete(req.params.id);
  if (!data) return next(new AppError('Notification not found.', 404));
  res.json({ success: true, message: 'Notification deleted.' });
};
