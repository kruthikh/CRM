const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const auditLog = require('../middleware/auditLogger');
const pdfService = require('../services/pdf.service');
const notificationService = require('../services/notification.service');

exports.getAllPayroll = async (req, res) => {
  const { month, year } = req.query;
  const filter = {};
  if (month) filter.month = parseInt(month);
  if (year) filter.year = parseInt(year);

  const features = new APIFeatures(Payroll.find(filter), req.query).sort().paginate();
  const payrolls = await features.query.populate('employee', 'firstName lastName employeeCode department');
  res.json({ success: true, data: payrolls });
};

exports.getPayroll = async (req, res, next) => {
  // Self-service: employees can only access their own payroll
  const payroll = await Payroll.findById(req.params.id).populate('employee');
  if (!payroll) return next(new AppError('Payroll record not found.', 404));

  if (req.user.role === 'employee') {
    const emp = await Employee.findOne({ user: req.user._id });
    if (!emp || !payroll.employee._id.equals(emp._id)) return next(new AppError('Access denied.', 403));
  }

  res.json({ success: true, data: payroll });
};

// @desc    Run monthly payroll for all employees
// @route   POST /api/payroll/run
exports.runPayroll = async (req, res, next) => {
  const { month, year } = req.body;
  if (!month || !year) return next(new AppError('Month and year are required.', 400));

  const employees = await Employee.find({ isActive: true, status: 'active' });
  const results = { created: 0, updated: 0, errors: [] };

  for (const emp of employees) {
    try {
      const existing = await Payroll.findOne({ employee: emp._id, month, year });
      if (existing && existing.status === 'paid') { results.errors.push({ emp: emp.fullName, error: 'Already paid' }); continue; }

      // Get attendance for the month
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
      const attendance = await Attendance.find({ employee: emp._id, date: { $gte: start, $lte: end } });

      const workingDays = 22; // Configurable from Settings
      const presentDays = attendance.filter((a) => a.status === 'present').length;
      const lopDays = Math.max(0, workingDays - presentDays);

      // Build pay components from salary structure
      const basicComp = emp.salaryStructure.find((c) => c.name === 'Basic' || c.name === 'basic');
      const basicMonthly = basicComp ? (basicComp.calculationType === 'fixed' ? basicComp.value : (emp.ctc / 12) * (basicComp.value / 100)) : 0;

      const components = emp.salaryStructure.map((comp) => ({
        name: comp.name,
        type: comp.type,
        amount: comp.calculationType === 'fixed' ? comp.value : (basicMonthly * comp.value) / 100,
      }));

      const lopPerDay = basicMonthly / workingDays;
      const lopDeduction = lopDays * lopPerDay;

      const payrollData = { employee: emp._id, month, year, components, workingDays, presentDays, paidLeaveDays: 0, lossOfPayDays: lopDays, lopDeduction, status: 'processed', processedAt: new Date(), createdBy: req.user._id };

      if (existing) { Object.assign(existing, payrollData); await existing.save(); results.updated++; }
      else { await Payroll.create(payrollData); results.created++; }

      // Notify employee
      await notificationService.create({ type: 'payroll_processed', title: 'Payslip Ready', message: `Your payslip for ${month}/${year} is ready.`, link: `/hr/payroll`, recipient: emp.user, createdBy: req.user._id });
    } catch (e) {
      results.errors.push({ emp: emp.firstName, error: e.message });
    }
  }

  await auditLog(req, 'CREATE', 'Payroll', null, null, null, `Payroll run: ${month}/${year}`);
  res.json({ success: true, data: results });
};

exports.updatePayroll = async (req, res, next) => {
  const payroll = await Payroll.findById(req.params.id);
  if (!payroll) return next(new AppError('Payroll record not found.', 404));
  if (payroll.status === 'paid') return next(new AppError('Cannot modify a paid payroll.', 400));
  Object.assign(payroll, req.body);
  await payroll.save();
  res.json({ success: true, data: payroll });
};

exports.approvePayroll = async (req, res, next) => {
  const payroll = await Payroll.findById(req.params.id);
  if (!payroll) return next(new AppError('Payroll not found.', 404));
  payroll.status = 'approved';
  payroll.approvedBy = req.user._id;
  payroll.approvedAt = new Date();
  await payroll.save();
  res.json({ success: true, data: payroll });
};

exports.generatePayslip = async (req, res, next) => {
  const payroll = await Payroll.findById(req.params.id).populate('employee').populate('approvedBy', 'firstName lastName');
  if (!payroll) return next(new AppError('Payroll not found.', 404));

  if (req.user.role === 'employee') {
    const emp = await Employee.findOne({ user: req.user._id });
    if (!emp || !payroll.employee._id.equals(emp._id)) return next(new AppError('Access denied.', 403));
  }

  const pdfBuffer = await pdfService.generatePayslipPdf(payroll);
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="payslip-${payroll.employee.employeeCode}-${payroll.month}-${payroll.year}.pdf"` });
  res.send(pdfBuffer);
};

exports.getMyPayslips = async (req, res, next) => {
  const emp = await Employee.findOne({ user: req.user._id });
  if (!emp) return next(new AppError('Employee profile not found.', 404));
  const payslips = await Payroll.find({ employee: emp._id, status: { $in: ['approved', 'paid'] } }).sort('-year -month').select('month year netPay status processedAt slipUrl');
  res.json({ success: true, data: payslips });
};
