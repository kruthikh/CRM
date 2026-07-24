const User = require('../models/User');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const auditLog = require('../middleware/auditLogger');

// @desc    Get all users
// @route   GET /api/users
// @access  super_admin
exports.getAllUsers = async (req, res) => {
  const features = new APIFeatures(User.find(), req.query)
    .filter()
    .search(['firstName', 'lastName', 'email'])
    .sort()
    .paginate();

  const [users, total] = await Promise.all([
    features.query,
    User.countDocuments(),
  ]);

  res.json({ success: true, total, page: features.page, limit: features.limit, data: users });
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  super_admin
exports.getUser = async (req, res, next) => {
  const user = await User.findById(req.params.id).populate('employeeId');
  if (!user) return next(new AppError('User not found.', 404));
  res.json({ success: true, data: user });
};

// @desc    Create user
// @route   POST /api/users
// @access  super_admin
exports.createUser = async (req, res, next) => {
  const { firstName, lastName, email, password, role, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return next(new AppError('A user with this email already exists.', 400));

  const user = await User.create({ firstName, lastName, email, password, role, phone, createdBy: req.user._id });
  await auditLog(req, 'CREATE', 'User', user._id, null, user, user.email);

  res.status(201).json({ success: true, data: user });
};

// @desc    Update user
// @route   PATCH /api/users/:id
// @access  super_admin
exports.updateUser = async (req, res, next) => {
  const { password, ...updateData } = req.body; // prevent password update here
  const before = await User.findById(req.params.id);
  if (!before) return next(new AppError('User not found.', 404));

  const updated = await User.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
  await auditLog(req, 'UPDATE', 'User', updated._id, before, updated, updated.email);

  res.json({ success: true, data: updated });
};

// @desc    Soft delete user
// @route   DELETE /api/users/:id
// @access  super_admin
exports.deleteUser = async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));
  if (user._id.equals(req.user._id)) return next(new AppError('You cannot delete yourself.', 400));

  user.isActive = false;
  user.deletedAt = new Date();
  await user.save({ validateBeforeSave: false });

  await auditLog(req, 'DELETE', 'User', user._id, null, null, user.email);
  res.json({ success: true, message: 'User deactivated successfully.' });
};

// @desc    Reset user password (admin)
// @route   PATCH /api/users/:id/reset-password
// @access  super_admin
exports.resetUserPassword = async (req, res, next) => {
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 8) {
    return next(new AppError('Password must be at least 8 characters.', 400));
  }

  const user = await User.findById(req.params.id).select('+password');
  if (!user) return next(new AppError('User not found.', 404));

  user.password = newPassword;
  await user.save();

  await auditLog(req, 'UPDATE', 'User', user._id, null, null, `Password reset for ${user.email}`);
  res.json({ success: true, message: 'Password reset successfully.' });
};
