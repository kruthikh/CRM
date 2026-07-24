const AuditLog = require('../models/AuditLog');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');

exports.getAll = async (req, res) => {
  const features = new APIFeatures(AuditLog.find(), req.query).filter().sort().paginate();
  const data = await features.query;
  res.json({ success: true, data });
};

exports.getOne = async (req, res, next) => {
  const data = await AuditLog.findById(req.params.id);
  if (!data) return next(new AppError('AuditLog not found.', 404));
  res.json({ success: true, data });
};

exports.createOne = async (req, res) => {
  const data = await AuditLog.create({ ...req.body, createdBy: req.user ? req.user._id : undefined });
  res.status(201).json({ success: true, data });
};

exports.updateOne = async (req, res, next) => {
  const data = await AuditLog.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!data) return next(new AppError('AuditLog not found.', 404));
  res.json({ success: true, data });
};

exports.deleteOne = async (req, res, next) => {
  const data = await AuditLog.findById(req.params.id);
  if (!data) return next(new AppError('AuditLog not found.', 404));
  
  if (data.isActive !== undefined) {
    data.isActive = false;
    data.deletedAt = new Date();
    await data.save({ validateBeforeSave: false });
  } else {
    await AuditLog.findByIdAndDelete(req.params.id);
  }
  res.json({ success: true, message: 'AuditLog deleted.' });
};
