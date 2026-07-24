const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  targetValue: { type: Number },
  actualValue: { type: Number },
  unit: { type: String }, // e.g. "deals", "%", "revenue"
  weight: { type: Number, default: 100 }, // % weight in overall score
  status: { type: String, enum: ['on_track', 'at_risk', 'achieved', 'missed'], default: 'on_track' },
});

const performanceReviewSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // manager
    cycle: { type: String, required: true }, // e.g. "Q1 2025", "Annual 2024"
    cycleStartDate: { type: Date },
    cycleEndDate: { type: Date },
    // Goals / KPIs
    goals: [goalSchema],
    // Reviews
    selfReview: {
      submittedAt: { type: Date },
      achievements: { type: String },
      challenges: { type: String },
      trainingNeeds: { type: String },
      overallRating: { type: Number, min: 1, max: 5 },
    },
    managerReview: {
      submittedAt: { type: Date },
      strengths: { type: String },
      areasOfImprovement: { type: String },
      overallRating: { type: Number, min: 1, max: 5 },
      recommendation: {
        type: String,
        enum: ['promote', 'increment', 'maintain', 'pip', 'terminate'],
      },
      incrementAmount: { type: Number },
      notes: { type: String },
    },
    // Final rating
    finalRating: { type: Number, min: 1, max: 5 },
    finalStatus: {
      type: String,
      enum: ['draft', 'self_review_pending', 'manager_review_pending', 'completed'],
      default: 'draft',
    },
    // Meta
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

performanceReviewSchema.index({ employee: 1, cycle: 1 });
performanceReviewSchema.index({ reviewer: 1, finalStatus: 1 });

performanceReviewSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('PerformanceReview', performanceReviewSchema);
