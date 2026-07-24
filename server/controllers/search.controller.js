const Client = require('../models/Client');
const Lead = require('../models/Lead');
const Employee = require('../models/Employee');
const AppError = require('../utils/AppError');

exports.globalSearch = async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json({ success: true, data: { clients: [], leads: [], employees: [] } });

  const regex = new RegExp(q, 'i');
  
  const [clients, leads, employees] = await Promise.all([
    Client.find({ companyName: regex }).limit(5).select('companyName industry status'),
    Lead.find({ $or: [{ firstName: regex }, { lastName: regex }, { company: regex }] }).limit(5).select('firstName lastName company status'),
    Employee.find({ $or: [{ firstName: regex }, { lastName: regex }, { employeeCode: regex }] }).limit(5).select('firstName lastName employeeCode department')
  ]);

  res.json({ success: true, data: { clients, leads, employees } });
};
