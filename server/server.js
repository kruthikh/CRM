require('dotenv').config();
require('express-async-errors');

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { notFound } = require('./middleware/notFound');

// Route imports
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const leadRoutes = require('./routes/lead.routes');
const opportunityRoutes = require('./routes/opportunity.routes');
const clientRoutes = require('./routes/client.routes');
const proposalRoutes = require('./routes/proposal.routes');
const invoiceRoutes = require('./routes/invoice.routes');
const activityRoutes = require('./routes/activity.routes');
const candidateRoutes = require('./routes/candidate.routes');
const jobPostingRoutes = require('./routes/jobPosting.routes');
const interviewRoutes = require('./routes/interview.routes');
const employeeRoutes = require('./routes/employee.routes');
const attendanceRoutes = require('./routes/attendance.routes');
const leaveRoutes = require('./routes/leave.routes');
const payrollRoutes = require('./routes/payroll.routes');
const performanceRoutes = require('./routes/performance.routes');
const trainingRoutes = require('./routes/training.routes');
const notificationRoutes = require('./routes/notification.routes');
const auditRoutes = require('./routes/audit.routes');
const documentRoutes = require('./routes/document.routes');
const settingsRoutes = require('./routes/settings.routes');
const searchRoutes = require('./routes/search.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(mongoSanitize());

// CORS
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Auth rate limiter (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  message: { success: false, message: 'Too many requests.' },
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'CRM API is running', timestamp: new Date().toISOString() });
});

// Mount routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', apiLimiter, userRoutes);
app.use('/api/leads', apiLimiter, leadRoutes);
app.use('/api/opportunities', apiLimiter, opportunityRoutes);
app.use('/api/clients', apiLimiter, clientRoutes);
app.use('/api/proposals', apiLimiter, proposalRoutes);
app.use('/api/invoices', apiLimiter, invoiceRoutes);
app.use('/api/activities', apiLimiter, activityRoutes);
app.use('/api/candidates', apiLimiter, candidateRoutes);
app.use('/api/job-postings', apiLimiter, jobPostingRoutes);
app.use('/api/interviews', apiLimiter, interviewRoutes);
app.use('/api/employees', apiLimiter, employeeRoutes);
app.use('/api/attendance', apiLimiter, attendanceRoutes);
app.use('/api/leaves', apiLimiter, leaveRoutes);
app.use('/api/payroll', apiLimiter, payrollRoutes);
app.use('/api/performance', apiLimiter, performanceRoutes);
app.use('/api/training', apiLimiter, trainingRoutes);
app.use('/api/notifications', apiLimiter, notificationRoutes);
app.use('/api/audit', apiLimiter, auditRoutes);
app.use('/api/documents', apiLimiter, documentRoutes);
app.use('/api/settings', apiLimiter, settingsRoutes);
app.use('/api/search', apiLimiter, searchRoutes);
app.use('/api/dashboard', apiLimiter, dashboardRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`\nServer running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION:', err.message);
  server.close(() => process.exit(1));
});

module.exports = app;
