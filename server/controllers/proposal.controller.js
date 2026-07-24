const Proposal = require('../models/Proposal');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const auditLog = require('../middleware/auditLogger');
const pdfService = require('../services/pdf.service');

exports.getAllProposals = async (req, res) => {
  const features = new APIFeatures(Proposal.find(), req.query).filter().search(['title', 'proposalNumber']).sort().paginate();
  const [proposals, total] = await Promise.all([features.query.populate('client', 'companyName').populate('assignedTo', 'firstName lastName'), Proposal.countDocuments()]);
  res.json({ success: true, total, page: features.page, limit: features.limit, data: proposals });
};

exports.getProposal = async (req, res, next) => {
  const proposal = await Proposal.findById(req.params.id).populate('client').populate('opportunity').populate('assignedTo', 'firstName lastName email').populate('createdBy', 'firstName lastName');
  if (!proposal) return next(new AppError('Proposal not found.', 404));
  res.json({ success: true, data: proposal });
};

exports.createProposal = async (req, res) => {
  const proposal = await Proposal.create({ ...req.body, createdBy: req.user._id, assignedTo: req.body.assignedTo || req.user._id });
  await auditLog(req, 'CREATE', 'Proposal', proposal._id, null, proposal, proposal.proposalNumber);
  res.status(201).json({ success: true, data: proposal });
};

exports.updateProposal = async (req, res, next) => {
  const proposal = await Proposal.findById(req.params.id);
  if (!proposal) return next(new AppError('Proposal not found.', 404));
  const before = proposal.toObject();

  // Save version on significant changes
  if (req.body.lineItems && proposal.status !== 'Draft') {
    proposal.versions.push({
      versionNumber: proposal.currentVersion,
      lineItems: proposal.lineItems,
      subtotal: proposal.subtotal,
      totalDiscount: proposal.totalDiscount,
      totalTax: proposal.totalTax,
      grandTotal: proposal.grandTotal,
      notes: proposal.notes,
      pdfUrl: proposal.pdfUrl,
      createdBy: req.user._id,
    });
    proposal.currentVersion += 1;
  }

  Object.assign(proposal, req.body);
  await proposal.save();
  await auditLog(req, 'UPDATE', 'Proposal', proposal._id, before, proposal, proposal.proposalNumber);
  res.json({ success: true, data: proposal });
};

exports.deleteProposal = async (req, res, next) => {
  const proposal = await Proposal.findById(req.params.id);
  if (!proposal) return next(new AppError('Proposal not found.', 404));
  proposal.isActive = false; proposal.deletedAt = new Date();
  await proposal.save({ validateBeforeSave: false });
  res.json({ success: true, message: 'Proposal deleted.' });
};

exports.generatePdf = async (req, res, next) => {
  const proposal = await Proposal.findById(req.params.id).populate('client').populate('createdBy', 'firstName lastName');
  if (!proposal) return next(new AppError('Proposal not found.', 404));

  const pdfBuffer = await pdfService.generateProposalPdf(proposal);
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${proposal.proposalNumber}.pdf"` });
  res.send(pdfBuffer);
};
