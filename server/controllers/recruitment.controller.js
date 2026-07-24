const Candidate = require('../models/Candidate');
const JobPosting = require('../models/JobPosting');
const Interview = require('../models/Interview');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const auditLog = require('../middleware/auditLogger');
const notificationService = require('../services/notification.service');

// --- Job Postings ---
exports.getAllJobPostings = async (req, res) => {
  const features = new APIFeatures(JobPosting.find(), req.query).filter().search(['title', 'department']).sort().paginate();
  const [jobs, total] = await Promise.all([features.query.populate('hiringManager', 'firstName lastName'), JobPosting.countDocuments()]);
  res.json({ success: true, total, page: features.page, limit: features.limit, data: jobs });
};

exports.getPublicJobPostings = async (req, res) => {
  const jobs = await JobPosting.find({ status: 'published', visibility: 'public' }).select('title department type location description requirements skills salaryMin salaryMax closingDate');
  res.json({ success: true, data: jobs });
};

exports.createJobPosting = async (req, res) => {
  const job = await JobPosting.create({ ...req.body, postedBy: req.user._id, createdBy: req.user._id });
  res.status(201).json({ success: true, data: job });
};

exports.updateJobPosting = async (req, res, next) => {
  const job = await JobPosting.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!job) return next(new AppError('Job posting not found.', 404));
  res.json({ success: true, data: job });
};

exports.deleteJobPosting = async (req, res, next) => {
  const job = await JobPosting.findById(req.params.id);
  if (!job) return next(new AppError('Job posting not found.', 404));
  job.isActive = false; job.deletedAt = new Date();
  await job.save({ validateBeforeSave: false });
  res.json({ success: true, message: 'Job posting removed.' });
};

// --- Candidates ---
exports.getAllCandidates = async (req, res) => {
  const { jobId } = req.query;
  const filter = jobId ? { jobPosting: jobId } : {};
  const features = new APIFeatures(Candidate.find(filter), req.query).filter().search(['firstName', 'lastName', 'email']).sort().paginate();
  const candidates = await features.query.populate('jobPosting', 'title department').populate('interviews');
  res.json({ success: true, data: candidates });
};

exports.getCandidatesKanban = async (req, res) => {
  const { jobId } = req.query;
  const match = { deletedAt: null, ...(jobId && { jobPosting: require('mongoose').Types.ObjectId(jobId) }) };
  const grouped = await Candidate.aggregate([
    { $match: match },
    { $group: { _id: '$stage', count: { $sum: 1 }, candidates: { $push: '$$ROOT' } } },
  ]);
  res.json({ success: true, data: grouped });
};

exports.getCandidate = async (req, res, next) => {
  const candidate = await Candidate.findById(req.params.id).populate('jobPosting').populate('interviews').populate('employee', 'firstName lastName employeeCode');
  if (!candidate) return next(new AppError('Candidate not found.', 404));
  res.json({ success: true, data: candidate });
};

exports.createCandidate = async (req, res) => {
  const candidate = await Candidate.create({ ...req.body, createdBy: req.user._id });
  // Increment job application count
  await JobPosting.findByIdAndUpdate(candidate.jobPosting, { $inc: { applications: 1 } });
  res.status(201).json({ success: true, data: candidate });
};

exports.updateCandidate = async (req, res, next) => {
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) return next(new AppError('Candidate not found.', 404));
  if (req.body.stage && req.body.stage !== candidate.stage) {
    candidate.stageHistory.push({ stage: req.body.stage, changedBy: req.user._id, notes: req.body.stageNotes });
  }
  Object.assign(candidate, req.body);
  await candidate.save();
  res.json({ success: true, data: candidate });
};

exports.deleteCandidate = async (req, res, next) => {
  const candidate = await Candidate.findById(req.params.id);
  if (!candidate) return next(new AppError('Candidate not found.', 404));
  candidate.isActive = false; candidate.deletedAt = new Date();
  await candidate.save({ validateBeforeSave: false });
  res.json({ success: true, message: 'Candidate removed.' });
};

// --- Interviews ---
exports.scheduleInterview = async (req, res, next) => {
  const interview = await Interview.create({ ...req.body, createdBy: req.user._id });
  // Link interview to candidate
  await Candidate.findByIdAndUpdate(interview.candidate, { $push: { interviews: interview._id } });
  // Notify interviewers
  for (const interviewerId of interview.interviewers) {
    await notificationService.create({ type: 'interview_scheduled', title: 'Interview Scheduled', message: `You have an interview scheduled on ${interview.scheduledAt.toDateString()}.`, link: `/hr/candidates/${interview.candidate}`, recipient: interviewerId, createdBy: req.user._id });
  }
  res.status(201).json({ success: true, data: interview });
};

exports.updateInterview = async (req, res, next) => {
  const interview = await Interview.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!interview) return next(new AppError('Interview not found.', 404));
  res.json({ success: true, data: interview });
};

exports.submitInterviewFeedback = async (req, res, next) => {
  const interview = await Interview.findById(req.params.id);
  if (!interview) return next(new AppError('Interview not found.', 404));
  interview.overallRating = req.body.overallRating;
  interview.recommendation = req.body.recommendation;
  interview.feedback = req.body.feedback;
  interview.scorecard = req.body.scorecard;
  interview.status = 'completed';
  await interview.save();
  res.json({ success: true, data: interview });
};
