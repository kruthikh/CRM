const mongoose = require('mongoose');

const CANDIDATE_STAGES = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];

const candidateSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    // Job applied for
    jobPosting: { type: mongoose.Schema.Types.ObjectId, ref: 'JobPosting', required: true },
    // Pipeline
    stage: { type: String, enum: CANDIDATE_STAGES, default: 'Applied' },
    stageHistory: [
      {
        stage: { type: String },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        notes: String,
      },
    ],
    // Resume & files
    resumeUrl: { type: String },
    resumePublicId: { type: String },
    // Parsed metadata
    parsedData: {
      skills: [String],
      experience: Number,
      currentCompany: String,
      currentDesignation: String,
      currentSalary: Number,
      expectedSalary: Number,
      noticePeriod: Number, // days
    },
    // Source
    source: {
      type: String,
      enum: ['Direct', 'Referral', 'LinkedIn', 'Job Board', 'Agency', 'Internal'],
      default: 'Direct',
    },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Outcome
    offerLetterUrl: { type: String },
    offerSalary: { type: Number },
    joiningDate: { type: Date },
    rejectedReason: { type: String },
    // Linked employee (on hire)
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    // Interviews
    interviews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Interview' }],
    // Meta
    notes: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

candidateSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

candidateSchema.index({ email: 1, jobPosting: 1 });
candidateSchema.index({ stage: 1, jobPosting: 1 });

candidateSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('Candidate', candidateSchema);
