const Lead = require('../models/Lead');
const Opportunity = require('../models/Opportunity');
const Activity = require('../models/Activity');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const auditLog = require('../middleware/auditLogger');
const { parse } = require('csv-parse/sync');

// @desc    Get all leads (with role-based filtering)
// @route   GET /api/leads
exports.getAllLeads = async (req, res) => {
  let baseQuery = Lead.find();

  // Sales executives only see their own leads
  if (req.user.role === 'sales_executive') {
    baseQuery = Lead.find({ assignedTo: req.user._id });
  }

  const features = new APIFeatures(baseQuery, req.query)
    .filter()
    .search(['firstName', 'lastName', 'email', 'company'])
    .sort()
    .paginate();

  const [leads, total] = await Promise.all([
    features.query.populate('assignedTo', 'firstName lastName avatar'),
    Lead.countDocuments(req.user.role === 'sales_executive' ? { assignedTo: req.user._id } : {}),
  ]);

  res.json({ success: true, total, page: features.page, limit: features.limit, data: leads });
};

// @desc    Get leads grouped by stage (kanban)
// @route   GET /api/leads/kanban
exports.getLeadsKanban = async (req, res) => {
  const matchStage = req.user.role === 'sales_executive'
    ? { assignedTo: req.user._id, deletedAt: null }
    : { deletedAt: null };

  const grouped = await Lead.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$stage',
        count: { $sum: 1 },
        totalValue: { $sum: '$estimatedValue' },
        leads: { $push: '$$ROOT' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({ success: true, data: grouped });
};

// @desc    Get single lead
// @route   GET /api/leads/:id
exports.getLead = async (req, res, next) => {
  const lead = await Lead.findById(req.params.id)
    .populate('assignedTo', 'firstName lastName email avatar')
    .populate('convertedTo');

  if (!lead) return next(new AppError('Lead not found.', 404));

  // Role check for sales_executive
  if (req.user.role === 'sales_executive' && !lead.assignedTo?._id.equals(req.user._id)) {
    return next(new AppError('Access denied.', 403));
  }

  // Get activity timeline
  const activities = await Activity.find({ relatedId: lead._id, relatedTo: 'Lead' })
    .populate('createdBy', 'firstName lastName avatar')
    .sort('-createdAt');

  res.json({ success: true, data: { ...lead.toJSON(), activities } });
};

// @desc    Create lead
// @route   POST /api/leads
exports.createLead = async (req, res, next) => {
  // Duplicate detection
  const { email, phone } = req.body;
  if (email || phone) {
    const dup = await Lead.findOne({ $or: [email ? { email } : null, phone ? { phone } : null].filter(Boolean) });
    if (dup) return next(new AppError(`Duplicate lead detected. A lead with this email/phone already exists (${dup.firstName} ${dup.lastName}).`, 409));
  }

  const lead = await Lead.create({ ...req.body, createdBy: req.user._id });
  await auditLog(req, 'CREATE', 'Lead', lead._id, null, lead, lead.fullName);

  res.status(201).json({ success: true, data: lead });
};

// @desc    Update lead
// @route   PATCH /api/leads/:id
exports.updateLead = async (req, res, next) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return next(new AppError('Lead not found.', 404));

  const before = lead.toObject();

  // Track stage change
  if (req.body.stage && req.body.stage !== lead.stage) {
    lead.stageHistory.push({ stage: req.body.stage, changedBy: req.user._id });
    // Create system activity
    await Activity.create({
      type: 'status_change',
      title: `Stage changed to "${req.body.stage}"`,
      relatedTo: 'Lead',
      relatedId: lead._id,
      createdBy: req.user._id,
    });
  }

  Object.assign(lead, req.body);
  await lead.save();

  await auditLog(req, 'UPDATE', 'Lead', lead._id, before, lead, lead.fullName);
  res.json({ success: true, data: lead });
};

// @desc    Delete lead (soft)
// @route   DELETE /api/leads/:id
exports.deleteLead = async (req, res, next) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return next(new AppError('Lead not found.', 404));

  lead.isActive = false;
  lead.deletedAt = new Date();
  await lead.save({ validateBeforeSave: false });

  await auditLog(req, 'DELETE', 'Lead', lead._id, null, null, lead.fullName);
  res.json({ success: true, message: 'Lead deleted.' });
};

// @desc    Convert lead to opportunity
// @route   POST /api/leads/:id/convert
exports.convertLead = async (req, res, next) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return next(new AppError('Lead not found.', 404));
  if (lead.isConverted) return next(new AppError('Lead is already converted.', 400));

  const opportunity = await Opportunity.create({
    title: req.body.title || `${lead.company || lead.fullName} - Opportunity`,
    lead: lead._id,
    value: req.body.value || lead.estimatedValue,
    currency: lead.currency,
    assignedTo: lead.assignedTo,
    description: req.body.description,
    expectedCloseDate: req.body.expectedCloseDate,
    createdBy: req.user._id,
  });

  lead.isConverted = true;
  lead.convertedAt = new Date();
  lead.convertedTo = opportunity._id;
  lead.stage = 'Won';
  await lead.save();

  await auditLog(req, 'UPDATE', 'Lead', lead._id, null, null, `Converted to Opportunity: ${opportunity.title}`);
  res.status(201).json({ success: true, data: opportunity });
};

// @desc    Bulk import leads via CSV
// @route   POST /api/leads/import
exports.importLeads = async (req, res, next) => {
  if (!req.file) return next(new AppError('Please upload a CSV file.', 400));

  const records = parse(req.file.buffer, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  const results = { created: 0, skipped: 0, errors: [] };

  for (const row of records) {
    try {
      const existing = await Lead.findOne({
        $or: [row.email ? { email: row.email } : null, row.phone ? { phone: row.phone } : null].filter(Boolean),
      });
      if (existing) { results.skipped++; continue; }

      await Lead.create({
        firstName: row.firstName || row.first_name || 'Unknown',
        lastName: row.lastName || row.last_name || 'Lead',
        email: row.email,
        phone: row.phone,
        company: row.company,
        source: row.source || 'Other',
        estimatedValue: Number(row.estimatedValue || row.value || 0),
        createdBy: req.user._id,
      });
      results.created++;
    } catch (e) {
      results.errors.push({ row: row.email || row.phone, error: e.message });
    }
  }

  await auditLog(req, 'IMPORT', 'Lead', null, null, null, `Imported ${results.created} leads`);
  res.json({ success: true, data: results });
};
