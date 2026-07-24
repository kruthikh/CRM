const Invoice = require('../models/Invoice');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const auditLog = require('../middleware/auditLogger');
const pdfService = require('../services/pdf.service');
const notificationService = require('../services/notification.service');

exports.getAllInvoices = async (req, res) => {
  const features = new APIFeatures(Invoice.find(), req.query).filter().search(['invoiceNumber']).sort().paginate();
  const [invoices, total] = await Promise.all([features.query.populate('client', 'companyName').populate('createdBy', 'firstName lastName'), Invoice.countDocuments()]);
  res.json({ success: true, total, page: features.page, limit: features.limit, data: invoices });
};

exports.getInvoice = async (req, res, next) => {
  const invoice = await Invoice.findById(req.params.id).populate('client').populate('opportunity').populate('proposal');
  if (!invoice) return next(new AppError('Invoice not found.', 404));
  res.json({ success: true, data: invoice });
};

exports.createInvoice = async (req, res) => {
  const invoice = await Invoice.create({ ...req.body, createdBy: req.user._id });
  await auditLog(req, 'CREATE', 'Invoice', invoice._id, null, invoice, invoice.invoiceNumber);
  res.status(201).json({ success: true, data: invoice });
};

exports.updateInvoice = async (req, res, next) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) return next(new AppError('Invoice not found.', 404));
  if (invoice.status === 'Paid') return next(new AppError('Cannot modify a paid invoice.', 400));
  const before = invoice.toObject();
  Object.assign(invoice, req.body);
  await invoice.save();
  await auditLog(req, 'UPDATE', 'Invoice', invoice._id, before, invoice, invoice.invoiceNumber);
  res.json({ success: true, data: invoice });
};

exports.deleteInvoice = async (req, res, next) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) return next(new AppError('Invoice not found.', 404));
  invoice.isActive = false; invoice.deletedAt = new Date();
  await invoice.save({ validateBeforeSave: false });
  res.json({ success: true, message: 'Invoice deleted.' });
};

// @desc    Log a payment
// @route   POST /api/invoices/:id/payments
exports.logPayment = async (req, res, next) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) return next(new AppError('Invoice not found.', 404));
  if (invoice.status === 'Paid') return next(new AppError('Invoice is already fully paid.', 400));

  invoice.payments.push({ ...req.body, recordedBy: req.user._id });
  await invoice.save();

  await auditLog(req, 'UPDATE', 'Invoice', invoice._id, null, null, `Payment logged: ${req.body.amount}`);

  if (invoice.status === 'Paid') {
    await notificationService.create({
      type: 'payment_received',
      title: 'Invoice Paid',
      message: `Invoice ${invoice.invoiceNumber} has been fully paid.`,
      link: `/sales/invoices/${invoice._id}`,
      recipient: invoice.createdBy,
      createdBy: req.user._id,
    });
  }

  res.json({ success: true, data: invoice });
};

exports.generatePdf = async (req, res, next) => {
  const invoice = await Invoice.findById(req.params.id).populate('client').populate('createdBy', 'firstName lastName');
  if (!invoice) return next(new AppError('Invoice not found.', 404));
  const pdfBuffer = await pdfService.generateInvoicePdf(invoice);
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${invoice.invoiceNumber}.pdf"` });
  res.send(pdfBuffer);
};

// Revenue by month
exports.getRevenueReport = async (req, res) => {
  const year = parseInt(req.query.year) || new Date().getFullYear();
  const revenue = await Invoice.aggregate([
    { $match: { status: { $in: ['Paid', 'Partially Paid'] }, isActive: true } },
    { $project: { month: { $month: '$issueDate' }, year: { $year: '$issueDate' }, amountPaid: 1 } },
    { $match: { year } },
    { $group: { _id: '$month', total: { $sum: '$amountPaid' } } },
    { $sort: { _id: 1 } },
  ]);
  res.json({ success: true, data: revenue });
};
