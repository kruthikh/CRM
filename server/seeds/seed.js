require('dotenv').config();
const mongoose = require('mongoose');

const User = require('../models/User');
const Client = require('../models/Client');
const Lead = require('../models/Lead');
const Opportunity = require('../models/Opportunity');
const Invoice = require('../models/Invoice');
const Employee = require('../models/Employee');
const JobPosting = require('../models/JobPosting');
const Candidate = require('../models/Candidate');
const { Leave } = require('../models/Leave');
const Attendance = require('../models/Attendance');
const Payroll = require('../models/Payroll');
const PerformanceReview = require('../models/PerformanceReview');
const Training = require('../models/Training');
const Notification = require('../models/Notification');

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected.\n');

    console.log('Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Employee.deleteMany({}),
      Client.deleteMany({}),
      Lead.deleteMany({}),
      Opportunity.deleteMany({}),
      Invoice.deleteMany({}),
      JobPosting.deleteMany({}),
      Candidate.deleteMany({}),
      Leave.deleteMany({}),
      Attendance.deleteMany({}),
      Payroll.deleteMany({}),
      PerformanceReview.deleteMany({}),
      Training.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log('Data cleared.\n');

    // --- USERS ---
    console.log('Creating users...');

    const superAdmin = await User.create({
      firstName: 'Rajesh',
      lastName: 'Sharma',
      email: 'admin@crm.com',
      password: 'admin1234',
      role: 'super_admin',
    });

    const hrManager = await User.create({
      firstName: 'Priya',
      lastName: 'Mehta',
      email: 'hr@crm.com',
      password: 'password123',
      role: 'hr_manager',
    });

    const hrExec = await User.create({
      firstName: 'Ankit',
      lastName: 'Patel',
      email: 'hrexec@crm.com',
      password: 'password123',
      role: 'hr_executive',
    });

    const salesManager = await User.create({
      firstName: 'Vikram',
      lastName: 'Nair',
      email: 'sales@crm.com',
      password: 'password123',
      role: 'sales_manager',
    });

    const salesExec = await User.create({
      firstName: 'Sunita',
      lastName: 'Iyer',
      email: 'salesexec@crm.com',
      password: 'password123',
      role: 'sales_executive',
    });

    const empUserData = [
      { firstName: 'Arjun', lastName: 'Verma', email: 'emp1@crm.com' },
      { firstName: 'Neha', lastName: 'Singh', email: 'emp2@crm.com' },
      { firstName: 'Rohan', lastName: 'Gupta', email: 'emp3@crm.com' },
      { firstName: 'Kavya', lastName: 'Reddy', email: 'emp4@crm.com' },
      { firstName: 'Siddharth', lastName: 'Joshi', email: 'emp5@crm.com' },
    ];

    const empUsers = [];
    for (const u of empUserData) {
      empUsers.push(await User.create({ ...u, password: 'password123', role: 'employee' }));
    }

    const adminId = superAdmin._id;

    // --- CLIENTS ---
    console.log('Creating clients...');
    const clients = await Client.insertMany([
      { companyName: 'TechNova Solutions', industry: 'IT', contactName: 'Amit Bose', contactEmail: 'amit@technova.com', contactPhone: '9876543210', status: 'active', website: 'https://technova.com', createdBy: adminId },
      { companyName: 'MediCare Hospitals', industry: 'Healthcare', contactName: 'Dr. Seema Kapoor', contactEmail: 'seema@medicare.in', contactPhone: '9876543211', status: 'active', createdBy: adminId },
      { companyName: 'FinTrust Capital', industry: 'Finance', contactName: 'Rajan Malhotra', contactEmail: 'rajan@fintrust.com', contactPhone: '9876543212', status: 'active', createdBy: adminId },
      { companyName: 'EduLearn Academy', industry: 'Education', contactName: 'Pooja Desai', contactEmail: 'pooja@edulearn.in', contactPhone: '9876543213', status: 'prospect', createdBy: adminId },
      { companyName: 'GreenBuild Infra', industry: 'Construction', contactName: 'Harish Rao', contactEmail: 'harish@greenbuild.com', contactPhone: '9876543214', status: 'inactive', createdBy: adminId },
    ]);

    // --- LEADS ---
    console.log('Creating leads...');
    const leads = await Lead.insertMany([
      { firstName: 'Aditya', lastName: 'Kumar', email: 'aditya.kumar@startupxyz.com', company: 'StartupXYZ', phone: '9111222333', stage: 'Qualified', source: 'LinkedIn', value: 250000, assignedTo: salesExec._id, createdBy: salesManager._id },
      { firstName: 'Meera', lastName: 'Pillai', email: 'meera@logisticspro.in', company: 'LogisticsPro', phone: '9111222334', stage: 'Contacted', source: 'Referral', value: 180000, assignedTo: salesExec._id, createdBy: salesManager._id },
      { firstName: 'Devraj', lastName: 'Shetty', email: 'devraj@retailmax.com', company: 'RetailMax', phone: '9111222335', stage: 'New', source: 'Website', value: 95000, createdBy: salesManager._id },
      { firstName: 'Ananya', lastName: 'Bhatt', email: 'ananya@cloudsystems.io', company: 'CloudSystems', phone: '9111222336', stage: 'Proposal Sent', source: 'Event', value: 420000, assignedTo: salesManager._id, createdBy: salesManager._id },
      { firstName: 'Kiran', lastName: 'Murthy', email: 'kiran@autoworks.in', company: 'AutoWorks', phone: '9111222337', stage: 'Negotiation', source: 'Email Campaign', value: 310000, assignedTo: salesExec._id, createdBy: salesManager._id },
    ]);

    // --- OPPORTUNITIES ---
    console.log('Creating opportunities...');
    await Opportunity.insertMany([
      { title: 'ERP System Implementation', client: clients[0]._id, value: 850000, stage: 'Proposal', probability: 60, expectedCloseDate: new Date('2026-09-30'), assignedTo: salesManager._id, createdBy: adminId },
      { title: 'Hospital Management System', client: clients[1]._id, value: 1200000, stage: 'Negotiation', probability: 75, expectedCloseDate: new Date('2026-08-31'), assignedTo: salesManager._id, createdBy: adminId },
      { title: 'Financial Analytics Dashboard', client: clients[2]._id, value: 560000, stage: 'Qualification', probability: 40, expectedCloseDate: new Date('2026-10-15'), assignedTo: salesExec._id, createdBy: adminId },
      { title: 'E-Learning Platform', client: clients[3]._id, value: 340000, stage: 'Needs Analysis', probability: 30, expectedCloseDate: new Date('2026-11-01'), assignedTo: salesExec._id, createdBy: adminId },
      { title: 'Construction Project Portal', client: clients[4]._id, value: 275000, stage: 'Won', probability: 100, expectedCloseDate: new Date('2026-07-15'), assignedTo: salesManager._id, createdBy: adminId },
    ]);

    // --- INVOICES ---
    console.log('Creating invoices...');
    await Invoice.insertMany([
      { invoiceNumber: 'INV-2026-001', client: clients[0]._id, amount: 85000, status: 'Paid', issueDate: new Date('2026-06-01'), dueDate: new Date('2026-06-30'), createdBy: adminId },
      { invoiceNumber: 'INV-2026-002', client: clients[1]._id, amount: 120000, status: 'Sent', issueDate: new Date('2026-07-01'), dueDate: new Date('2026-07-31'), createdBy: adminId },
      { invoiceNumber: 'INV-2026-003', client: clients[2]._id, amount: 56000, status: 'Paid', issueDate: new Date('2026-06-15'), dueDate: new Date('2026-07-15'), createdBy: adminId },
      { invoiceNumber: 'INV-2026-004', client: clients[3]._id, amount: 34000, status: 'Overdue', issueDate: new Date('2026-06-01'), dueDate: new Date('2026-06-30'), createdBy: adminId },
      { invoiceNumber: 'INV-2026-005', client: clients[0]._id, amount: 42000, status: 'Draft', issueDate: new Date('2026-07-15'), dueDate: new Date('2026-08-15'), createdBy: adminId },
    ]);

    // --- EMPLOYEES ---
    console.log('Creating employee profiles...');

    const employeeData = [
      { firstName: 'Arjun', lastName: 'Verma', email: 'emp1@crm.com', department: 'Engineering', designation: 'Senior Software Engineer', employmentType: 'full_time', ctc: 1200000, gender: 'male', joiningDate: new Date('2024-03-01') },
      { firstName: 'Neha', lastName: 'Singh', email: 'emp2@crm.com', department: 'Marketing', designation: 'Marketing Manager', employmentType: 'full_time', ctc: 900000, gender: 'female', joiningDate: new Date('2023-08-15') },
      { firstName: 'Rohan', lastName: 'Gupta', email: 'emp3@crm.com', department: 'Engineering', designation: 'Backend Developer', employmentType: 'full_time', ctc: 800000, gender: 'male', joiningDate: new Date('2025-01-10') },
      { firstName: 'Kavya', lastName: 'Reddy', email: 'emp4@crm.com', department: 'HR', designation: 'HR Coordinator', employmentType: 'full_time', ctc: 650000, gender: 'female', joiningDate: new Date('2024-06-01') },
      { firstName: 'Siddharth', lastName: 'Joshi', email: 'emp5@crm.com', department: 'Sales', designation: 'Sales Executive', employmentType: 'full_time', ctc: 720000, gender: 'male', joiningDate: new Date('2024-09-20') },
    ];

    const employees = [];
    for (let i = 0; i < 5; i++) {
      const emp = await Employee.create({
        ...employeeData[i],
        employeeCode: `EMP-${String(i + 1).padStart(4, '0')}`,
        user: empUsers[i]._id,
        status: 'active',
        location: 'Bangalore',
        salaryStructure: [
          { name: 'Basic', type: 'earning', calculationType: 'percentage', value: 40 },
          { name: 'HRA', type: 'earning', calculationType: 'percentage', value: 20 },
          { name: 'Special Allowance', type: 'earning', calculationType: 'percentage', value: 30 },
          { name: 'Provident Fund', type: 'deduction', calculationType: 'percentage', value: 12 },
          { name: 'Professional Tax', type: 'deduction', calculationType: 'fixed', value: 200 },
        ],
        createdBy: adminId,
      });
      employees.push(emp);

      empUsers[i].employeeId = emp._id;
      empUsers[i].department = emp.department;
      empUsers[i].designation = emp.designation;
      await empUsers[i].save({ validateBeforeSave: false });
    }

    // --- JOB POSTINGS ---
    console.log('Creating job postings...');
    const jobs = await JobPosting.insertMany([
      { title: 'Senior React Developer', department: 'Engineering', location: 'Bangalore (Remote)', type: 'full_time', status: 'published', visibility: 'public', experienceMin: 3, experienceMax: 6, salaryMin: 800000, salaryMax: 1400000, openings: 2, description: 'We are looking for an experienced React developer to join our growing engineering team.', skills: ['React', 'JavaScript', 'TypeScript', 'Node.js'], createdBy: adminId },
      { title: 'Digital Marketing Specialist', department: 'Marketing', location: 'Mumbai', type: 'full_time', status: 'published', visibility: 'public', experienceMin: 2, experienceMax: 5, salaryMin: 500000, salaryMax: 900000, openings: 1, description: 'Drive our digital marketing initiatives across SEO, SEM, and social media platforms.', skills: ['SEO', 'Google Ads', 'Analytics', 'Content Marketing'], createdBy: adminId },
      { title: 'HR Business Partner', department: 'HR', location: 'Bangalore', type: 'full_time', status: 'published', visibility: 'public', experienceMin: 4, experienceMax: 8, salaryMin: 700000, salaryMax: 1100000, openings: 1, description: 'Partner with business leaders to align HR strategies with organizational goals.', skills: ['Talent Management', 'HRIS', 'Performance Management'], createdBy: adminId },
      { title: 'Full Stack Developer (Contract)', department: 'Engineering', location: 'Remote', type: 'contract', status: 'published', visibility: 'public', experienceMin: 2, experienceMax: 5, salaryMin: 600000, salaryMax: 1000000, openings: 3, description: '6-month contract role to support our product development team.', skills: ['Node.js', 'React', 'MongoDB', 'AWS'], createdBy: adminId },
      { title: 'Sales Development Representative', department: 'Sales', location: 'Delhi', type: 'full_time', status: 'closed', visibility: 'public', experienceMin: 0, experienceMax: 2, salaryMin: 350000, salaryMax: 600000, openings: 2, description: 'Entry-level sales role with excellent growth potential.', skills: ['Communication', 'CRM', 'Lead Generation'], createdBy: adminId },
    ]);

    // --- CANDIDATES ---
    console.log('Creating candidates...');
    await Candidate.insertMany([
      { firstName: 'Rahul', lastName: 'Khanna', email: 'rahul.khanna@email.com', phone: '9888111222', jobPosting: jobs[0]._id, stage: 'Interview', source: 'LinkedIn', parsedData: { experience: 4, skills: ['React', 'Node.js', 'MongoDB'], currentCompany: 'WebTech Solutions', currentSalary: 750000, expectedSalary: 1100000 }, createdBy: adminId },
      { firstName: 'Divya', lastName: 'Nambiar', email: 'divya.nambiar@email.com', phone: '9888111223', jobPosting: jobs[0]._id, stage: 'Offer', source: 'Direct', parsedData: { experience: 5, skills: ['React', 'TypeScript', 'AWS'], currentCompany: 'Innovate Labs', currentSalary: 900000, expectedSalary: 1300000 }, createdBy: adminId },
      { firstName: 'Suresh', lastName: 'Babu', email: 'suresh.babu@email.com', phone: '9888111224', jobPosting: jobs[1]._id, stage: 'Screening', source: 'Job Board', parsedData: { experience: 3, skills: ['SEO', 'Google Analytics', 'Content Writing'], currentCompany: 'Digital Edge', currentSalary: 480000, expectedSalary: 700000 }, createdBy: adminId },
      { firstName: 'Ritika', lastName: 'Saxena', email: 'ritika.saxena@email.com', phone: '9888111225', jobPosting: jobs[2]._id, stage: 'Hired', source: 'Referral', parsedData: { experience: 6, skills: ['Talent Acquisition', 'HRIS', 'L&D'], currentCompany: 'People First HR', currentSalary: 850000, expectedSalary: 1050000 }, joiningDate: new Date('2026-08-01'), createdBy: adminId },
      { firstName: 'Ashwin', lastName: 'Rajan', email: 'ashwin.rajan@email.com', phone: '9888111226', jobPosting: jobs[3]._id, stage: 'Applied', source: 'Agency', parsedData: { experience: 2, skills: ['Node.js', 'Express', 'React', 'PostgreSQL'], currentCompany: 'Freelance', currentSalary: 0, expectedSalary: 800000 }, createdBy: adminId },
    ]);

    // Update application counts
    await JobPosting.findByIdAndUpdate(jobs[0]._id, { $inc: { applications: 2 } });
    await JobPosting.findByIdAndUpdate(jobs[1]._id, { $inc: { applications: 1 } });
    await JobPosting.findByIdAndUpdate(jobs[2]._id, { $inc: { applications: 1 } });
    await JobPosting.findByIdAndUpdate(jobs[3]._id, { $inc: { applications: 1 } });

    // --- LEAVE REQUESTS ---
    console.log('Creating leave records...');

    const today = new Date();
    const lastMonth = new Date(today);
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    await Leave.insertMany([
      { employee: employees[0]._id, leaveType: 'earned', startDate: new Date('2026-07-10'), endDate: new Date('2026-07-12'), reason: 'Family vacation planned in advance.', status: 'approved', approvedBy: hrManager._id, approvedAt: new Date('2026-07-08'), createdBy: empUsers[0]._id },
      { employee: employees[1]._id, leaveType: 'sick', startDate: new Date('2026-07-18'), endDate: new Date('2026-07-19'), reason: 'Fever and flu symptoms.', status: 'approved', approvedBy: hrManager._id, approvedAt: new Date('2026-07-18'), createdBy: empUsers[1]._id },
      { employee: employees[2]._id, leaveType: 'casual', startDate: new Date('2026-07-25'), endDate: new Date('2026-07-25'), reason: 'Personal errand at government office.', status: 'pending', createdBy: empUsers[2]._id },
      { employee: employees[3]._id, leaveType: 'unpaid', startDate: new Date('2026-07-05'), endDate: new Date('2026-07-06'), reason: 'Family emergency out of station.', status: 'rejected', approvedBy: hrManager._id, rejectedReason: 'Insufficient leave balance and critical project deadline.', createdBy: empUsers[3]._id },
      { employee: employees[4]._id, leaveType: 'earned', startDate: new Date('2026-08-01'), endDate: new Date('2026-08-03'), reason: 'Annual family trip.', status: 'pending', createdBy: empUsers[4]._id },
    ]);

    // --- ATTENDANCE RECORDS ---
    console.log('Creating attendance records...');

    const attendanceDates = [
      new Date('2026-07-18'),
      new Date('2026-07-19'),
      new Date('2026-07-20'),
      new Date('2026-07-21'),
      new Date('2026-07-22'),
    ];

    const attendanceRecords = [];
    for (const emp of employees) {
      for (const date of attendanceDates) {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        const checkIn = new Date(date);
        checkIn.setHours(9, Math.floor(Math.random() * 30), 0, 0);
        const checkOut = new Date(date);
        checkOut.setHours(18, Math.floor(Math.random() * 30), 0, 0);

        attendanceRecords.push({
          employee: emp._id,
          date: d,
          status: 'present',
          checkIn,
          checkOut,
          isLate: checkIn.getHours() > 9 || (checkIn.getHours() === 9 && checkIn.getMinutes() > 30),
          createdBy: adminId,
        });
      }
    }

    // Mark one employee absent on one day
    attendanceRecords[2].status = 'absent';
    delete attendanceRecords[2].checkIn;
    delete attendanceRecords[2].checkOut;

    // Mark another as half day
    attendanceRecords[7].status = 'half_day';

    await Attendance.insertMany(attendanceRecords);

    // --- PAYROLL RECORDS ---
    console.log('Creating payroll records...');

    const payrollStatuses = ['paid', 'paid', 'processed', 'draft', 'paid'];

    for (let i = 0; i < 5; i++) {
      const emp = employees[i];
      const monthlyCtc = emp.ctc / 12;
      const basicMonthly = monthlyCtc * 0.40;

      const components = [
        { name: 'Basic', type: 'earning', amount: Math.round(basicMonthly) },
        { name: 'HRA', type: 'earning', amount: Math.round(monthlyCtc * 0.20) },
        { name: 'Special Allowance', type: 'earning', amount: Math.round(monthlyCtc * 0.30) },
        { name: 'Provident Fund', type: 'deduction', amount: Math.round(basicMonthly * 0.12) },
        { name: 'Professional Tax', type: 'deduction', amount: 200 },
      ];

      await Payroll.create({
        employee: emp._id,
        month: 7,
        year: 2026,
        components,
        workingDays: 22,
        presentDays: 20,
        lossOfPayDays: 2,
        lopDeduction: Math.round((basicMonthly / 22) * 2),
        status: payrollStatuses[i],
        processedAt: new Date('2026-07-31'),
        approvedBy: payrollStatuses[i] === 'paid' ? adminId : undefined,
        approvedAt: payrollStatuses[i] === 'paid' ? new Date('2026-07-31') : undefined,
        paidAt: payrollStatuses[i] === 'paid' ? new Date('2026-08-01') : undefined,
        createdBy: adminId,
      });
    }

    // --- PERFORMANCE REVIEWS ---
    console.log('Creating performance reviews...');

    const finalStatuses = ['completed', 'completed', 'self_review_pending', 'completed', 'completed'];
    const ratings = [4, 5, null, 3, 4];

    for (let i = 0; i < 5; i++) {
      await PerformanceReview.create({
        employee: employees[i]._id,
        reviewer: hrManager._id,
        cycle: 'Q1 2026',
        cycleStartDate: new Date('2026-01-01'),
        cycleEndDate: new Date('2026-03-31'),
        selfReview: ratings[i] ? {
          submittedAt: new Date('2026-04-05'),
          achievements: `Successfully delivered ${3 + i} projects on time with excellent quality.`,
          challenges: 'Managing cross-functional dependencies and tight deadlines.',
          trainingNeeds: 'Leadership and advanced technical certifications.',
          overallRating: ratings[i],
        } : undefined,
        managerReview: ratings[i] && finalStatuses[i] === 'completed' ? {
          submittedAt: new Date('2026-04-15'),
          strengths: 'Strong technical skills, good collaboration, reliable delivery.',
          areasOfImprovement: 'Could improve on proactive communication with stakeholders.',
          overallRating: ratings[i],
          recommendation: ratings[i] >= 4 ? 'increment' : 'maintain',
        } : undefined,
        finalRating: ratings[i],
        finalStatus: finalStatuses[i],
        createdBy: adminId,
      });
    }

    // --- TRAINING PROGRAMS ---
    console.log('Creating training programs...');

    const trainings = await Training.insertMany([
      { title: 'Advanced React & Performance Optimization', description: 'Deep dive into React hooks, memoization, code splitting, and profiling techniques for production-grade applications.', category: 'Technical', format: 'online', duration: 16, startDate: new Date('2026-07-28'), endDate: new Date('2026-07-29'), status: 'upcoming', maxParticipants: 15, createdBy: adminId },
      { title: 'Leadership Essentials for First-Time Managers', description: 'Practical skills for new and emerging leaders: communication, team motivation, conflict resolution, and goal setting.', category: 'Leadership', format: 'classroom', duration: 8, startDate: new Date('2026-07-15'), endDate: new Date('2026-07-15'), status: 'completed', maxParticipants: 20, createdBy: adminId },
      { title: 'POSH & Workplace Compliance 2026', description: 'Annual mandatory training on Prevention of Sexual Harassment, workplace ethics, and legal compliance.', category: 'Compliance', format: 'online', duration: 4, startDate: new Date('2026-07-01'), endDate: new Date('2026-07-01'), status: 'completed', maxParticipants: 100, createdBy: adminId },
      { title: 'Data Privacy & Information Security', description: 'GDPR, data handling best practices, phishing awareness, and password hygiene for all employees.', category: 'Compliance', format: 'self_paced', duration: 6, startDate: new Date('2026-08-01'), status: 'upcoming', maxParticipants: 100, createdBy: adminId },
      { title: 'Customer Success & Communication Skills', description: 'Improve client-facing communication, active listening, objection handling, and relationship building.', category: 'Soft Skills', format: 'workshop', duration: 12, startDate: new Date('2026-07-10'), endDate: new Date('2026-07-11'), status: 'ongoing', maxParticipants: 25, createdBy: adminId },
    ]);

    // Enroll employees in training
    trainings[0].enrollments.push({ employee: employees[0]._id, status: 'enrolled' });
    trainings[0].enrollments.push({ employee: employees[2]._id, status: 'enrolled' });
    trainings[1].enrollments.push({ employee: employees[1]._id, status: 'completed', completedAt: new Date('2026-07-15'), score: 88 });
    trainings[2].enrollments.push({ employee: employees[0]._id, status: 'completed', completedAt: new Date('2026-07-01'), score: 92 });
    trainings[2].enrollments.push({ employee: employees[1]._id, status: 'completed', completedAt: new Date('2026-07-01'), score: 95 });
    trainings[4].enrollments.push({ employee: employees[4]._id, status: 'in_progress' });

    for (const t of trainings) await t.save();

    // --- NOTIFICATIONS ---
    console.log('Creating notifications...');

    await Notification.insertMany([
      {
        recipient: empUsers[0]._id,
        type: 'leave_approved',
        title: 'Leave Approved',
        message: 'Your earned leave from 10 Jul to 12 Jul 2026 has been approved.',
        link: '/leave',
        isRead: false,
        createdBy: hrManager._id,
      },
      {
        recipient: empUsers[1]._id,
        type: 'leave_approved',
        title: 'Leave Approved',
        message: 'Your sick leave on 18-19 Jul 2026 has been approved.',
        link: '/leave',
        isRead: true,
        readAt: new Date('2026-07-18'),
        createdBy: hrManager._id,
      },
      {
        recipient: hrManager._id,
        type: 'leave_request',
        title: 'New Leave Request',
        message: 'Rohan Gupta has requested 1 day of casual leave on 25 Jul 2026.',
        link: '/leave',
        isRead: false,
        createdBy: empUsers[2]._id,
      },
      {
        recipient: empUsers[0]._id,
        type: 'payroll_processed',
        title: 'Payslip Ready',
        message: 'Your payslip for July 2026 is ready for download.',
        link: '/payroll',
        isRead: false,
        createdBy: adminId,
      },
      {
        recipient: hrManager._id,
        type: 'leave_request',
        title: 'New Leave Request',
        message: 'Siddharth Joshi has requested 3 days of earned leave from 1 Aug 2026.',
        link: '/leave',
        isRead: false,
        createdBy: empUsers[4]._id,
      },
      {
        recipient: empUsers[2]._id,
        type: 'review_due',
        title: 'Performance Self-Review Pending',
        message: 'Please complete your Q1 2026 self-review by 10 Aug 2026.',
        link: '/performance',
        isRead: false,
        createdBy: hrManager._id,
      },
      {
        recipient: empUsers[1]._id,
        type: 'payroll_processed',
        title: 'Payslip Ready',
        message: 'Your payslip for July 2026 is ready for download.',
        link: '/payroll',
        isRead: false,
        createdBy: adminId,
      },
    ]);

    console.log('\nDatabase seeded successfully.\n');
    console.log('=================================');
    console.log('Login Credentials');
    console.log('=================================');
    console.log('Super Admin\n  Email: admin@crm.com\n  Password: admin1234\n');
    console.log('HR Manager\n  Email: hr@crm.com\n  Password: password123\n');
    console.log('HR Executive\n  Email: hrexec@crm.com\n  Password: password123\n');
    console.log('Sales Manager\n  Email: sales@crm.com\n  Password: password123\n');
    console.log('Sales Executive\n  Email: salesexec@crm.com\n  Password: password123\n');
    for (let i = 1; i <= 5; i++) {
      console.log(`Employee ${i}\n  Email: emp${i}@crm.com\n  Password: password123\n`);
    }
    console.log('=================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    console.error(err);
    process.exit(1);
  }
};

seedDatabase();
