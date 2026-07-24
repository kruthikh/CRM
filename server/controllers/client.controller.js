const Client = require('../models/Client');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const auditLog = require('../middleware/auditLogger');

exports.getAllClients = async (req, res) => {
  const features = new APIFeatures(Client.find(), req.query).filter().search(['companyName']).sort().paginate();
  const [clients, total] = await Promise.all([features.query.populate('accountManager', 'firstName lastName'), Client.countDocuments()]);
  res.json({ success: true, total, page: features.page, limit: features.limit, data: clients });
};

exports.getClient = async (req, res, next) => {
  const client = await Client.findById(req.params.id).populate('accountManager', 'firstName lastName email').populate('opportunities').populate('invoices');
  if (!client) return next(new AppError('Client not found.', 404));
  res.json({ success: true, data: client });
};

exports.createClient = async (req, res) => {
  const client = await Client.create({ ...req.body, createdBy: req.user._id });
  await auditLog(req, 'CREATE', 'Client', client._id, null, client, client.companyName);
  res.status(201).json({ success: true, data: client });
};

exports.updateClient = async (req, res, next) => {
  const before = await Client.findById(req.params.id);
  if (!before) return next(new AppError('Client not found.', 404));
  const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  await auditLog(req, 'UPDATE', 'Client', client._id, before, client, client.companyName);
  res.json({ success: true, data: client });
};

exports.deleteClient = async (req, res, next) => {
  const client = await Client.findById(req.params.id);
  if (!client) return next(new AppError('Client not found.', 404));
  client.isActive = false; client.deletedAt = new Date();
  await client.save({ validateBeforeSave: false });
  await auditLog(req, 'DELETE', 'Client', client._id, null, null, client.companyName);
  res.json({ success: true, message: 'Client deleted.' });
};

// Get expiring contracts (within 30 days)
exports.getExpiringContracts = async (req, res) => {
  const days = parseInt(req.query.days) || 30;
  const cutoff = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const clients = await Client.find({ contractEndDate: { $lte: cutoff, $gte: new Date() }, status: 'active' });
  res.json({ success: true, data: clients });
};
