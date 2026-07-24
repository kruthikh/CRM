const Client = require('../models/Client');
const Lead = require('../models/Lead');
const Invoice = require('../models/Invoice');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Notification = require('../models/Notification');

exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isEmployee = req.user.role === 'employee';

    if (isEmployee) {
      const emp = await Employee.findOne({ user: req.user._id });
      const empId = emp ? emp._id : null;

      const [myAttendance, unreadNotifications] = await Promise.all([
        empId ? Attendance.findOne({ employee: empId, date: { $gte: today } }) : null,
        Notification.countDocuments({ recipient: req.user._id, isRead: false }),
      ]);

      return res.json({
        success: true,
        data: {
          checkedInToday: myAttendance ? !!myAttendance.checkIn : false,
          attendanceStatus: myAttendance ? myAttendance.status : 'not_recorded',
          unreadNotifications,
          totalClients: 0,
          totalLeads: 0,
          totalRevenue: 0,
          totalInvoices: 0,
          totalEmployees: 0,
          attendanceSummary: { presentToday: 0, total: 0 },
          recentActivities: [],
        },
      });
    }

    const [
      totalClients,
      totalLeads,
      invoices,
      totalEmployees,
      presentToday,
      unreadNotifications,
    ] = await Promise.all([
      Client.countDocuments({ status: 'active' }),
      Lead.countDocuments({ status: { $ne: 'Lost' } }),
      Invoice.find({ status: { $ne: 'Draft' } }).select('amount status'),
      Employee.countDocuments({ status: 'active' }),
      Attendance.countDocuments({ date: { $gte: today }, status: 'present' }),
      Notification.countDocuments({ recipient: req.user._id, isRead: false }),
    ]);

    const totalRevenue = invoices
      .filter(i => i.status === 'Paid')
      .reduce((acc, curr) => acc + (curr.amount || 0), 0);

    res.json({
      success: true,
      data: {
        totalClients,
        totalLeads,
        totalRevenue,
        totalInvoices: invoices.length,
        totalEmployees,
        attendanceSummary: {
          presentToday,
          total: totalEmployees,
        },
        recentActivities: [],
        unreadNotifications,
      },
    });
  } catch (err) {
    console.error('Dashboard error:', err.message);
    res.status(500).json({ success: false, message: 'Server error on dashboard stats' });
  }
};
