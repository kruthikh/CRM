require('dotenv').config();
const mongoose = require('mongoose');

// Models
const User = require('../models/User');
const Client = require('../models/Client');
const Lead = require('../models/Lead');
const Opportunity = require('../models/Opportunity');
const Invoice = require('../models/Invoice');
const Employee = require('../models/Employee');
const JobPosting = require('../models/JobPosting');
const Candidate = require('../models/Candidate');
const { Leave } = require('../models/Leave'); // Fixed import
const Attendance = require('../models/Attendance');
const Payroll = require('../models/Payroll');
const PerformanceReview = require('../models/PerformanceReview');
const Training = require('../models/Training');

const seedSampleData = async () => {
  try {
    console.log('⏳ Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    let admin = await User.findOne({ email: 'admin@crm.com' });
    if (!admin) {
      admin = await User.create({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@crm.com',
        password: 'admin1234',
        role: 'super_admin',
        isActive: true,
      });
      console.log('Created Admin user.');
    }
    const adminId = admin._id;

    // --- CLIENTS ---
    console.log('Creating Clients...');
    await Client.deleteMany({});
    const clients = await Client.insertMany([
      { companyName: 'Acme Corp', industry: 'Manufacturing', status: 'active', createdBy: adminId },
      { companyName: 'TechFlow', industry: 'IT', status: 'active', createdBy: adminId },
      { companyName: 'MediLife', industry: 'Healthcare', status: 'prospect', createdBy: adminId },
      { companyName: 'FinServe Group', industry: 'Finance', status: 'active', createdBy: adminId },
      { companyName: 'EduSmart', industry: 'Education', status: 'inactive', createdBy: adminId },
    ]);

    // --- LEADS ---
    console.log('Creating Leads...');
    await Lead.deleteMany({});
    const leads = await Lead.insertMany([
      { firstName: 'John', lastName: 'Doe', email: 'john@example.com', company: 'JD Tech', stage: 'New', source: 'Website', createdBy: adminId },
      { firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com', company: 'Alice Co', stage: 'Contacted', source: 'Referral', createdBy: adminId },
      { firstName: 'Bob', lastName: 'Brown', email: 'bob@example.com', company: 'BuildIt', stage: 'Qualified', source: 'LinkedIn', createdBy: adminId },
      { firstName: 'Carol', lastName: 'White', email: 'carol@example.com', company: 'CW Inc', stage: 'Proposal Sent', source: 'Email Campaign', createdBy: adminId },
      { firstName: 'Eve', lastName: 'Davis', email: 'eve@example.com', company: 'Eve LLC', stage: 'Negotiation', source: 'Event', createdBy: adminId },
    ]);

    // --- OPPORTUNITIES ---
    console.log('Creating Opportunities...');
    await Opportunity.deleteMany({});
    const opportunities = await Opportunity.insertMany([
      { title: 'ERP Implementation', client: clients[0]._id, value: 50000, stage: 'Proposal', expectedCloseDate: new Date(), createdBy: adminId },
      { title: 'Cloud Migration', client: clients[1]._id, value: 75000, stage: 'Negotiation', expectedCloseDate: new Date(), createdBy: adminId },
      { title: 'Health App Dev', client: clients[2]._id, value: 120000, stage: 'Qualification', expectedCloseDate: new Date(), createdBy: adminId },
      { title: 'Payment Gateway Integration', client: clients[3]._id, value: 30000, stage: 'Needs Analysis', expectedCloseDate: new Date(), createdBy: adminId },
      { title: 'LMS Setup', client: clients[4]._id, value: 45000, stage: 'Won', expectedCloseDate: new Date(), createdBy: adminId },
    ]);

    // --- INVOICES ---
    console.log('Creating Invoices...');
    await Invoice.deleteMany({});
    const invoices = await Invoice.insertMany([
      { invoiceNumber: 'INV-00001', client: clients[0]._id, amount: 10000, status: 'Paid', issueDate: new Date(), dueDate: new Date(), createdBy: adminId },
      { invoiceNumber: 'INV-00002', client: clients[1]._id, amount: 25000, status: 'Sent', issueDate: new Date(), dueDate: new Date(), createdBy: adminId },
      { invoiceNumber: 'INV-00003', client: clients[3]._id, amount: 5000, status: 'Draft', issueDate: new Date(), dueDate: new Date(), createdBy: adminId },
      { invoiceNumber: 'INV-00004', client: clients[4]._id, amount: 15000, status: 'Paid', issueDate: new Date(), dueDate: new Date(), createdBy: adminId },
      { invoiceNumber: 'INV-00005', client: clients[0]._id, amount: 10000, status: 'Overdue', issueDate: new Date(), dueDate: new Date(), createdBy: adminId },
    ]);

    // --- EMPLOYEES ---
    console.log('Creating Employees...');
    await Employee.deleteMany({});
    const employees = await Employee.insertMany([
      { employeeCode: 'EMP-0001', firstName: 'Michael', lastName: 'Scott', email: 'michael@crm.com', department: 'Management', designation: 'Regional Manager', joiningDate: new Date(), createdBy: adminId },
      { employeeCode: 'EMP-0002', firstName: 'Jim', lastName: 'Halpert', email: 'jim@crm.com', department: 'Sales', designation: 'Sales Executive', joiningDate: new Date(), createdBy: adminId },
      { employeeCode: 'EMP-0003', firstName: 'Pam', lastName: 'Beesly', email: 'pam@crm.com', department: 'Admin', designation: 'Receptionist', joiningDate: new Date(), createdBy: adminId },
      { employeeCode: 'EMP-0004', firstName: 'Dwight', lastName: 'Schrute', email: 'dwight@crm.com', department: 'Sales', designation: 'Assistant RM', joiningDate: new Date(), createdBy: adminId },
      { employeeCode: 'EMP-0005', firstName: 'Toby', lastName: 'Flenderson', email: 'toby@crm.com', department: 'HR', designation: 'HR Representative', joiningDate: new Date(), createdBy: adminId },
    ]);

    // --- JOB POSTINGS & CANDIDATES ---
    console.log('Creating Job Postings & Candidates...');
    await JobPosting.deleteMany({});
    const jobs = await JobPosting.insertMany([
      { title: 'Frontend Developer', department: 'Engineering', location: 'Remote', type: 'full_time', status: 'published', createdBy: adminId },
      { title: 'Sales Associate', department: 'Sales', location: 'New York', type: 'full_time', status: 'published', createdBy: adminId },
      { title: 'HR Manager', department: 'HR', location: 'Chicago', type: 'full_time', status: 'closed', createdBy: adminId },
      { title: 'Backend Developer', department: 'Engineering', location: 'Remote', type: 'contract', status: 'published', createdBy: adminId },
      { title: 'Marketing Specialist', department: 'Marketing', location: 'Remote', type: 'part_time', status: 'published', createdBy: adminId },
    ]);

    await Candidate.deleteMany({});
    await Candidate.insertMany([
      { firstName: 'Harry', lastName: 'Potter', email: 'harry@hogwarts.com', phone: '111222333', jobPosting: jobs[0]._id, stage: 'Applied', createdBy: adminId },
      { firstName: 'Hermione', lastName: 'Granger', email: 'hermione@hogwarts.com', phone: '222333444', jobPosting: jobs[0]._id, stage: 'Interview', createdBy: adminId },
      { firstName: 'Ron', lastName: 'Weasley', email: 'ron@hogwarts.com', phone: '333444555', jobPosting: jobs[1]._id, stage: 'Rejected', createdBy: adminId },
      { firstName: 'Draco', lastName: 'Malfoy', email: 'draco@hogwarts.com', phone: '444555666', jobPosting: jobs[3]._id, stage: 'Offer', createdBy: adminId },
      { firstName: 'Neville', lastName: 'Longbottom', email: 'neville@hogwarts.com', phone: '555666777', jobPosting: jobs[4]._id, stage: 'Hired', createdBy: adminId },
    ]);

    // --- HR MODULES (Leaves, Attendance, Payroll, Performance, Training) ---
    console.log('Creating HR Records...');
    await Leave.deleteMany({});
    await Leave.insertMany([
      { employee: employees[0]._id, leaveType: 'earned', startDate: new Date(), endDate: new Date(), reason: 'Vacation', status: 'approved', createdBy: adminId },
      { employee: employees[1]._id, leaveType: 'sick', startDate: new Date(), endDate: new Date(), reason: 'Fever', status: 'approved', createdBy: adminId },
      { employee: employees[2]._id, leaveType: 'casual', startDate: new Date(), endDate: new Date(), reason: 'Personal work', status: 'pending', createdBy: adminId },
      { employee: employees[3]._id, leaveType: 'unpaid', startDate: new Date(), endDate: new Date(), reason: 'Emergency', status: 'rejected', createdBy: adminId },
      { employee: employees[4]._id, leaveType: 'earned', startDate: new Date(), endDate: new Date(), reason: 'Trip', status: 'approved', createdBy: adminId },
    ]);

    const dates = [
      new Date('2026-07-20T10:00:00Z'),
      new Date('2026-07-21T10:00:00Z'),
      new Date('2026-07-22T10:00:00Z')
    ];
    await Attendance.deleteMany({});
    await Attendance.insertMany([
      { employee: employees[0]._id, date: dates[0], status: 'present', createdBy: adminId },
      { employee: employees[1]._id, date: dates[0], status: 'present', createdBy: adminId },
      { employee: employees[2]._id, date: dates[0], status: 'absent', createdBy: adminId },
      { employee: employees[3]._id, date: dates[0], status: 'half_day', createdBy: adminId },
      { employee: employees[4]._id, date: dates[0], status: 'on_leave', createdBy: adminId },
    ]);

    await Payroll.deleteMany({});
    await Payroll.insertMany([
      { employee: employees[0]._id, month: 7, year: 2026, status: 'paid', createdBy: adminId },
      { employee: employees[1]._id, month: 7, year: 2026, status: 'processed', createdBy: adminId },
      { employee: employees[2]._id, month: 7, year: 2026, status: 'draft', createdBy: adminId },
      { employee: employees[3]._id, month: 7, year: 2026, status: 'paid', createdBy: adminId },
      { employee: employees[4]._id, month: 7, year: 2026, status: 'processed', createdBy: adminId },
    ]);

    await PerformanceReview.deleteMany({});
    await PerformanceReview.insertMany([
      { employee: employees[0]._id, reviewer: adminId, cycle: 'Q1 2026', finalRating: 5, finalStatus: 'completed', createdBy: adminId },
      { employee: employees[1]._id, reviewer: adminId, cycle: 'Q1 2026', finalRating: 4, finalStatus: 'completed', createdBy: adminId },
      { employee: employees[2]._id, reviewer: adminId, cycle: 'Q1 2026', finalRating: 3, finalStatus: 'draft', createdBy: adminId },
      { employee: employees[3]._id, reviewer: adminId, cycle: 'Q1 2026', finalRating: 5, finalStatus: 'completed', createdBy: adminId },
      { employee: employees[4]._id, reviewer: adminId, cycle: 'Q1 2026', finalRating: 2, finalStatus: 'completed', createdBy: adminId },
    ]);

    await Training.deleteMany({});
    await Training.insertMany([
      { title: 'Sales Onboarding', description: 'Basic sales training', status: 'completed', createdBy: adminId },
      { title: 'Advanced React', description: 'Frontend tech stack', status: 'ongoing', createdBy: adminId },
      { title: 'HR Compliance', description: 'Legal updates', status: 'upcoming', createdBy: adminId },
      { title: 'Security Awareness', description: 'InfoSec', status: 'completed', createdBy: adminId },
      { title: 'Leadership 101', description: 'For managers', status: 'upcoming', createdBy: adminId },
    ]);

    console.log('🎉 Successfully seeded 5 sample records for all major modules!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Sample seed failed:', err.message);
    process.exit(1);
  }
};

seedSampleData();
