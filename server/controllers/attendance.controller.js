const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');

exports.getAttendance = async (req, res) => {
  const { employeeId, month, year } = req.query;
  const filter = {};
  if (employeeId) filter.employee = employeeId;
  if (month && year) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    filter.date = { $gte: start, $lte: end };
  }
  const records = await Attendance.find(filter)
    .populate('employee', 'firstName lastName employeeCode')
    .sort('date');
  res.json({ success: true, data: records });
};

exports.createAttendance = async (req, res, next) => {
  const { employee, date, status, checkIn, checkOut, notes } = req.body;
  if (!employee || !date) {
    return next(new AppError('Employee and date are required.', 400));
  }

  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  const existing = await Attendance.findOne({ employee, date: targetDate });
  if (existing) {
    return next(new AppError('Attendance record already exists for this employee on this date.', 400));
  }

  const record = await Attendance.create({
    employee,
    date: targetDate,
    status: status || 'present',
    checkIn: checkIn ? new Date(checkIn) : undefined,
    checkOut: checkOut ? new Date(checkOut) : undefined,
    notes,
    createdBy: req.user._id,
  });

  const populated = await record.populate('employee', 'firstName lastName employeeCode');
  res.status(201).json({ success: true, data: populated });
};

exports.updateAttendance = async (req, res, next) => {
  const record = await Attendance.findById(req.params.id);
  if (!record) return next(new AppError('Attendance record not found.', 404));

  const { status, checkIn, checkOut, notes } = req.body;
  if (status) record.status = status;
  if (checkIn) record.checkIn = new Date(checkIn);
  if (checkOut) record.checkOut = new Date(checkOut);
  if (notes !== undefined) record.notes = notes;

  await record.save();
  const populated = await record.populate('employee', 'firstName lastName employeeCode');
  res.json({ success: true, data: populated });
};

exports.deleteAttendance = async (req, res, next) => {
  const record = await Attendance.findById(req.params.id);
  if (!record) return next(new AppError('Attendance record not found.', 404));
  record.isActive = false;
  await record.save({ validateBeforeSave: false });
  res.json({ success: true, message: 'Attendance record removed.' });
};

exports.checkIn = async (req, res, next) => {
  const employee = await Employee.findOne({ user: req.user._id });
  if (!employee) return next(new AppError('Employee profile not found.', 404));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existing = await Attendance.findOne({ employee: employee._id, date: today });
  if (existing && existing.checkIn) return next(new AppError('Already checked in today.', 400));

  let record = existing || new Attendance({ employee: employee._id, date: today, createdBy: req.user._id });
  record.checkIn = new Date();
  record.checkInIp = req.ip;
  record.status = 'present';

  const checkInHour = record.checkIn.getHours();
  const checkInMin = record.checkIn.getMinutes();
  record.isLate = checkInHour > 9 || (checkInHour === 9 && checkInMin > 30);

  await record.save();
  res.json({ success: true, data: record });
};

exports.checkOut = async (req, res, next) => {
  const employee = await Employee.findOne({ user: req.user._id });
  if (!employee) return next(new AppError('Employee profile not found.', 404));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const record = await Attendance.findOne({ employee: employee._id, date: today });
  if (!record || !record.checkIn) return next(new AppError('No check-in found for today.', 400));
  if (record.checkOut) return next(new AppError('Already checked out today.', 400));

  record.checkOut = new Date();
  record.checkOutIp = req.ip;
  record.isEarlyExit = record.checkOut.getHours() < 18;
  await record.save();

  res.json({ success: true, data: record });
};

exports.getMyAttendance = async (req, res, next) => {
  const employee = await Employee.findOne({ user: req.user._id });
  if (!employee) return next(new AppError('Employee profile not found.', 404));

  const { month, year } = req.query;
  const m = parseInt(month) || new Date().getMonth() + 1;
  const y = parseInt(year) || new Date().getFullYear();
  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 0, 23, 59, 59);

  const records = await Attendance.find({ employee: employee._id, date: { $gte: start, $lte: end } }).sort('date');
  res.json({ success: true, data: records });
};

exports.getMonthlySummary = async (req, res) => {
  const { month, year } = req.query;
  const m = parseInt(month) || new Date().getMonth() + 1;
  const y = parseInt(year) || new Date().getFullYear();
  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 0, 23, 59, 59);

  const summary = await Attendance.aggregate([
    { $match: { date: { $gte: start, $lte: end } } },
    {
      $group: {
        _id: '$employee',
        presentDays: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
        absentDays: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
        halfDays: { $sum: { $cond: [{ $eq: ['$status', 'half_day'] }, 1, 0] } },
        totalHours: { $sum: '$workedHours' },
        lateDays: { $sum: { $cond: ['$isLate', 1, 0] } },
      },
    },
    { $lookup: { from: 'employees', localField: '_id', foreignField: '_id', as: 'employee' } },
    { $unwind: '$employee' },
  ]);
  res.json({ success: true, data: summary });
};
