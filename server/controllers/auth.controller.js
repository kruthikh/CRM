const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const auditLog = require('../middleware/auditLogger');
const { generateTokens, setRefreshCookie } = require('../middleware/auth');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  const { firstName, lastName, email, password } = req.body;

  if (!firstName || !lastName || !email || !password) {
    return next(new AppError('Please provide all required fields.', 400));
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    return next(new AppError('User already exists with this email.', 400));
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    role: 'employee', // Default role for open signup
    isActive: true,
  });

  const { accessToken, refreshToken } = generateTokens(user._id);

  user.refreshToken = refreshToken;
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  setRefreshCookie(res, refreshToken);

  await auditLog(req, 'REGISTER', 'User', user._id, null, user, user.email);

  res.status(201).json({
    success: true,
    accessToken,
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      preferences: user.preferences,
    },
  });
};

// @desc    Login
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Please provide email and password.', 400));
  }

  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user || !(await user.matchPassword(password))) {
    await auditLog(req, 'LOGIN', 'User', null, null, null, email);
    return next(new AppError('Invalid email or password.', 401));
  }

  if (!user.isActive) {
    return next(new AppError('Your account is deactivated. Contact admin.', 403));
  }

  const { accessToken, refreshToken } = generateTokens(user._id);

  // Store refresh token hash in DB
  user.refreshToken = refreshToken;
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  setRefreshCookie(res, refreshToken);

  await auditLog(req, 'LOGIN', 'User', user._id, null, null, user.email);

  res.json({
    success: true,
    accessToken,
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      preferences: user.preferences,
    },
  });
};

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public (requires refresh cookie)
exports.refresh = async (req, res, next) => {
  const token = req.cookies?.refreshToken;
  if (!token) return next(new AppError('No refresh token provided.', 401));

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user || user.refreshToken !== token) {
      return next(new AppError('Invalid refresh token.', 401));
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id);
    user.refreshToken = newRefreshToken;
    await user.save({ validateBeforeSave: false });
    setRefreshCookie(res, newRefreshToken);

    res.json({ success: true, accessToken });
  } catch {
    return next(new AppError('Invalid or expired refresh token.', 401));
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  const user = await User.findById(req.user._id).select('+refreshToken');
  if (user) {
    user.refreshToken = undefined;
    await user.save({ validateBeforeSave: false });
  }

  res.clearCookie('refreshToken');
  await auditLog(req, 'LOGOUT', 'User', req.user._id, null, null, req.user.email);

  res.json({ success: true, message: 'Logged out successfully.' });
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  const user = await User.findById(req.user._id).populate('employeeId', 'department designation');
  res.json({ success: true, data: user });
};

// @desc    Update current user profile
// @route   PATCH /api/auth/me
// @access  Private
exports.updateMe = async (req, res, next) => {
  const { firstName, lastName, phone, preferences } = req.body;

  // Prevent role/password change through this endpoint
  if (req.body.password || req.body.role) {
    return next(new AppError('Use dedicated endpoints to change password or role.', 400));
  }

  const before = req.user.toObject();
  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { firstName, lastName, phone, preferences, ...(req.file && { avatar: req.file.path }) },
    { new: true, runValidators: true }
  );

  await auditLog(req, 'UPDATE', 'User', req.user._id, before, updated, req.user.email);
  res.json({ success: true, data: updated });
};

// @desc    Change password
// @route   PATCH /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.matchPassword(currentPassword))) {
    return next(new AppError('Current password is incorrect.', 401));
  }
  if (newPassword.length < 8) {
    return next(new AppError('New password must be at least 8 characters.', 400));
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password changed successfully.' });
};
