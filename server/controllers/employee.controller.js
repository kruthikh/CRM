const Employee = require('../models/Employee');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const auditLog = require('../middleware/auditLogger');

const hrRoles = ['super_admin', 'hr_manager', 'hr_executive'];

exports.getAllEmployees = async (req, res) => {
  const features = new APIFeatures(Employee.find(), req.query)
    .filter()
    .search(['firstName', 'lastName', 'email', 'employeeCode', 'department', 'designation'])
    .sort()
    .paginate();

  const [employees, total] = await Promise.all([
    features.query.populate('reportingManager', 'firstName lastName').populate('user', 'email role'),
    Employee.countDocuments(),
  ]);
  res.json({ success: true, total, page: features.page, limit: features.limit, data: employees });
};

exports.getEmployee = async (req, res, next) => {
  // Employees can only view their own record
  const targetId = req.params.id;
  const isHR = hrRoles.includes(req.user.role);

  if (!isHR) {
    const emp = await Employee.findOne({ user: req.user._id });
    if (!emp || !emp._id.equals(targetId)) {
      return next(new AppError('Access denied.', 403));
    }
  }

  const employee = await Employee.findById(targetId)
    .populate('reportingManager', 'firstName lastName email')
    .populate('user', 'email role lastLogin')
    .populate('documents');

  if (!employee) return next(new AppError('Employee not found.', 404));
  res.json({ success: true, data: employee });
};

exports.createEmployee = async (req, res, next) => {
  // Create employee record
  const employee = await Employee.create({ ...req.body, createdBy: req.user._id });

  // Auto-create user account if email & password provided
  if (req.body.userPassword) {
    const user = await User.create({
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      password: req.body.userPassword,
      role: req.body.userRole || 'employee',
      employeeId: employee._id,
      department: employee.department,
      designation: employee.designation,
      createdBy: req.user._id,
    });
    employee.user = user._id;
    await employee.save({ validateBeforeSave: false });
  }

  await auditLog(req, 'CREATE', 'Employee', employee._id, null, employee, employee.fullName);
  res.status(201).json({ success: true, data: employee });
};

exports.updateEmployee = async (req, res, next) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) return next(new AppError('Employee not found.', 404));

  const before = employee.toObject();
  // Remove sensitive fields from update unless HR Manager/Super Admin
  if (req.user.role === 'hr_executive') {
    delete req.body.salaryStructure;
    delete req.body.ctc;
    delete req.body.bankDetails;
  }

  Object.assign(employee, req.body);
  await employee.save();
  await auditLog(req, 'UPDATE', 'Employee', employee._id, before, employee, employee.fullName);
  res.json({ success: true, data: employee });
};

exports.deleteEmployee = async (req, res, next) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) return next(new AppError('Employee not found.', 404));
  employee.isActive = false; employee.deletedAt = new Date(); employee.status = 'terminated';
  await employee.save({ validateBeforeSave: false });
  // Deactivate linked user
  if (employee.user) await User.findByIdAndUpdate(employee.user, { isActive: false, deletedAt: new Date() });
  await auditLog(req, 'DELETE', 'Employee', employee._id, null, null, employee.fullName);
  res.json({ success: true, message: 'Employee deactivated.' });
};

exports.getMyProfile = async (req, res, next) => {
  const employee = await Employee.findOne({ user: req.user._id }).populate('reportingManager', 'firstName lastName email');
  if (!employee) return next(new AppError('Employee profile not found.', 404));
  res.json({ success: true, data: employee });
};

exports.updateOnboarding = async (req, res, next) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) return next(new AppError('Employee not found.', 404));
  const { itemIndex, completed } = req.body;
  if (employee.onboardingChecklist[itemIndex]) {
    employee.onboardingChecklist[itemIndex].completed = completed;
    if (completed) employee.onboardingChecklist[itemIndex].completedAt = new Date();
    employee.onboardingComplete = employee.onboardingChecklist.every((i) => i.completed);
    await employee.save();
  }
  res.json({ success: true, data: employee });
};

// Headcount by department
exports.getHeadcountReport = async (req, res) => {
  const headcount = await Employee.aggregate([
    { $match: { isActive: true, deletedAt: null } },
    { $group: { _id: '$department', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  res.json({ success: true, data: headcount });
};
