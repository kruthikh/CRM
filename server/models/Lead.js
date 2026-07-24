const mongoose = require('mongoose');

const LEAD_STAGES = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'];
const LEAD_SOURCES = ['Referral', 'Website', 'Cold Call', 'LinkedIn', 'Event', 'Email Campaign', 'Partner', 'Other'];
const INDUSTRIES = ['IT', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Education', 'Real Estate', 'Other'];

const leadSchema = new mongoose.Schema(
  {
    // Contact info
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    company: { type: String, trim: true },
    designation: { type: String, trim: true },
    website: { type: String, trim: true },
    // Lead meta
    source: { type: String, enum: LEAD_SOURCES, default: 'Website' },
    industry: { type: String, enum: INDUSTRIES, default: 'Other' },
    stage: { type: String, enum: LEAD_STAGES, default: 'New' },
    score: { type: String, enum: ['hot', 'warm', 'cold'], default: 'cold' },
    estimatedValue: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    // Assignment
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Pipeline
    stageHistory: [
      {
        stage: { type: String },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    // Outcome
    lostReason: { type: String },
    convertedAt: { type: Date },
    convertedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
    isConverted: { type: Boolean, default: false },
    // Follow-up
    nextFollowUpDate: { type: Date },
    tags: [{ type: String }],
    notes: { type: String },
    // Meta
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

// Indexes
leadSchema.index({ email: 1 });
leadSchema.index({ phone: 1 });
leadSchema.index({ stage: 1, assignedTo: 1 });
leadSchema.index({ createdAt: -1 });
leadSchema.index({ estimatedValue: -1 });

leadSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Soft-delete filter
leadSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('Lead', leadSchema);
