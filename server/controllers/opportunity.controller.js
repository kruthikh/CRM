const Opportunity = require('../models/Opportunity');
const Activity = require('../models/Activity');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const auditLog = require('../middleware/auditLogger');

exports.getAllOpportunities = async (req, res) => {
  let base = Opportunity.find();
  if (req.user.role === 'sales_executive') base = Opportunity.find({ assignedTo: req.user._id });

  const features = new APIFeatures(base, req.query).filter().search(['title']).sort().paginate();
  const [opps, total] = await Promise.all([
    features.query.populate('assignedTo', 'firstName lastName avatar').populate('client', 'companyName'),
    Opportunity.countDocuments(),
  ]);

  res.json({ success: true, total, page: features.page, limit: features.limit, data: opps });
};

exports.getOpportunitiesKanban = async (req, res) => {
  const match = req.user.role === 'sales_executive'
    ? { assignedTo: req.user._id, deletedAt: null }
    : { deletedAt: null };

  const grouped = await Opportunity.aggregate([
    { $match: match },
    { $group: { _id: '$stage', count: { $sum: 1 }, totalValue: { $sum: '$value' }, items: { $push: '$$ROOT' } } },
  ]);
  res.json({ success: true, data: grouped });
};

exports.getOpportunity = async (req, res, next) => {
  const opp = await Opportunity.findById(req.params.id)
    .populate('assignedTo', 'firstName lastName email')
    .populate('client')
    .populate('lead')
    .populate('proposals')
    .populate('invoices');
  if (!opp) return next(new AppError('Opportunity not found.', 404));
  const activities = await Activity.find({ relatedId: opp._id, relatedTo: 'Opportunity' }).sort('-createdAt').populate('createdBy', 'firstName lastName');
  res.json({ success: true, data: { ...opp.toObject(), activities } });
};

exports.createOpportunity = async (req, res) => {
  const opp = await Opportunity.create({ ...req.body, createdBy: req.user._id });
  await auditLog(req, 'CREATE', 'Opportunity', opp._id, null, opp, opp.title);
  res.status(201).json({ success: true, data: opp });
};

exports.updateOpportunity = async (req, res, next) => {
  const opp = await Opportunity.findById(req.params.id);
  if (!opp) return next(new AppError('Opportunity not found.', 404));
  const before = opp.toObject();

  if (req.body.stage && req.body.stage !== opp.stage) {
    opp.stageHistory.push({ stage: req.body.stage, changedBy: req.user._id });
    await Activity.create({ type: 'status_change', title: `Stage changed to "${req.body.stage}"`, relatedTo: 'Opportunity', relatedId: opp._id, createdBy: req.user._id });
  }
  Object.assign(opp, req.body);
  await opp.save();
  await auditLog(req, 'UPDATE', 'Opportunity', opp._id, before, opp, opp.title);
  res.json({ success: true, data: opp });
};

exports.deleteOpportunity = async (req, res, next) => {
  const opp = await Opportunity.findById(req.params.id);
  if (!opp) return next(new AppError('Opportunity not found.', 404));
  opp.isActive = false; opp.deletedAt = new Date();
  await opp.save({ validateBeforeSave: false });
  await auditLog(req, 'DELETE', 'Opportunity', opp._id, null, null, opp.title);
  res.json({ success: true, message: 'Opportunity deleted.' });
};
