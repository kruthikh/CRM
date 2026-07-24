const { Leave, LeaveBalance } = require('../models/Leave');
const Employee = require('../models/Employee');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const auditLog = require('../middleware/auditLogger');
const notificationService = require('../services/notification.service');

exports.getAllLeaves = async (req, res) => {
  const filter = {};
  if (req.user.role === 'employee') {
    const emp = await Employee.findOne({ user: req.user._id });
    if (emp) filter.employee = emp._id;
  }
  const features = new APIFeatures(Leave.find(filter), req.query).filter().sort().paginate();
  const leaves = await features.query
    .populate('employee', 'firstName lastName employeeCode')
    .populate('approvedBy', 'firstName lastName');
  res.json({ success: true, data: leaves });
};

exports.getLeave = async (req, res, next) => {
  const leave = await Leave.findById(req.params.id)
    .populate('employee', 'firstName lastName email')
    .populate('approvedBy', 'firstName lastName');
  if (!leave) return next(new AppError('Leave not found.', 404));
  res.json({ success: true, data: leave });
};

// Employee applies for their own leave
exports.applyLeave = async (req, res, next) => {
  const employee = await Employee.findOne({ user: req.user._id });
  if (!employee) return next(new AppError('Employee profile not found. Contact HR.', 404));

  const leave = await Leave.create({ ...req.body, employee: employee._id, createdBy: req.user._id });

  await notificationService.create({
    type: 'leave_request',
    title: 'New Leave Request',
    message: `${employee.firstName} ${employee.lastName} has requested ${leave.totalDays} day(s) of ${leave.leaveType} leave.`,
    link: `/leave`,
    recipientRole: ['hr_manager', 'hr_executive'],
    createdBy: req.user._id,
  });

  await auditLog(req, 'CREATE', 'Leave', leave._id, null, leave, `${employee.firstName} ${employee.lastName} - ${leave.leaveType}`);
  res.status(201).json({ success: true, data: leave });
};

// HR creates leave on behalf of an employee
exports.adminCreateLeave = async (req, res, next) => {
  const { employee: employeeId, leaveType, startDate, endDate, reason, status } = req.body;
  if (!employeeId) return next(new AppError('Employee ID is required.', 400));

  const employee = await Employee.findById(employeeId);
  if (!employee) return next(new AppError('Employee not found.', 404));

  const leave = await Leave.create({
    employee: employeeId,
    leaveType,
    startDate,
    endDate,
    reason,
    status: status || 'approved',
    approvedBy: status === 'approved' ? req.user._id : undefined,
    approvedAt: status === 'approved' ? new Date() : undefined,
    createdBy: req.user._id,
  });

  await auditLog(req, 'CREATE', 'Leave', leave._id, null, leave, `Admin created for ${employee.firstName} ${employee.lastName}`);
  res.status(201).json({ success: true, data: leave });
};

exports.updateLeave = async (req, res, next) => {
  const leave = await Leave.findById(req.params.id);
  if (!leave) return next(new AppError('Leave not found.', 404));
  if (leave.status !== 'pending') return next(new AppError('Only pending leaves can be modified.', 400));
  Object.assign(leave, req.body);
  await leave.save();
  res.json({ success: true, data: leave });
};

exports.approveLeave = async (req, res, next) => {
  const leave = await Leave.findById(req.params.id).populate('employee');
  if (!leave) return next(new AppError('Leave not found.', 404));
  if (leave.status !== 'pending') return next(new AppError('Leave is no longer pending.', 400));

  leave.status = 'approved';
  leave.approvedBy = req.user._id;
  leave.approvedAt = new Date();
  await leave.save();

  await LeaveBalance.findOneAndUpdate(
    { employee: leave.employee._id, type: leave.leaveType, year: new Date().getFullYear() },
    { $inc: { used: leave.totalDays, balance: -leave.totalDays, pending: -leave.totalDays } },
    { upsert: true }
  );

  const emp = leave.employee;
  if (emp.user) {
    await notificationService.create({
      type: 'leave_approved',
      title: 'Leave Approved',
      message: `Your ${leave.leaveType} leave from ${new Date(leave.startDate).toDateString()} to ${new Date(leave.endDate).toDateString()} has been approved.`,
      link: `/leave`,
      recipientId: emp.user,
      createdBy: req.user._id,
    });
  }

  await auditLog(req, 'UPDATE', 'Leave', leave._id, null, null, `Approved: ${emp.firstName} ${emp.lastName}`);
  res.json({ success: true, data: leave });
};

exports.rejectLeave = async (req, res, next) => {
  const leave = await Leave.findById(req.params.id).populate('employee');
  if (!leave) return next(new AppError('Leave not found.', 404));
  if (leave.status !== 'pending') return next(new AppError('Leave is no longer pending.', 400));

  leave.status = 'rejected';
  leave.approvedBy = req.user._id;
  leave.rejectedReason = req.body.reason;
  await leave.save();

  const emp = leave.employee;
  if (emp.user) {
    await notificationService.create({
      type: 'leave_rejected',
      title: 'Leave Rejected',
      message: `Your ${leave.leaveType} leave has been rejected. Reason: ${req.body.reason || 'Not specified'}.`,
      link: `/leave`,
      recipientId: emp.user,
      createdBy: req.user._id,
    });
  }

  await auditLog(req, 'UPDATE', 'Leave', leave._id, null, null, `Rejected: ${emp.firstName} ${emp.lastName}`);
  res.json({ success: true, data: leave });
};

exports.cancelLeave = async (req, res, next) => {
  const leave = await Leave.findById(req.params.id);
  if (!leave) return next(new AppError('Leave not found.', 404));
  if (!['pending', 'approved'].includes(leave.status)) return next(new AppError('Leave cannot be cancelled.', 400));

  const oldStatus = leave.status;
  leave.status = 'cancelled';
  await leave.save();

  if (oldStatus === 'approved') {
    await LeaveBalance.findOneAndUpdate(
      { employee: leave.employee, type: leave.leaveType, year: new Date().getFullYear() },
      { $inc: { used: -leave.totalDays, balance: leave.totalDays } }
    );
  }

  res.json({ success: true, data: leave });
};

exports.getLeaveBalance = async (req, res, next) => {
  const emp = await Employee.findOne({ user: req.user._id });
  if (!emp) return next(new AppError('Employee profile not found.', 404));

  const balances = await LeaveBalance.find({ employee: emp._id, year: new Date().getFullYear() });
  res.json({ success: true, data: balances });
};
