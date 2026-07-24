const mongoose = require('mongoose');

const scorecardItemSchema = new mongoose.Schema({
  criterion: { type: String },
  score: { type: Number, min: 1, max: 5 },
  comment: { type: String },
});

const interviewSchema = new mongoose.Schema(
  {
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
    jobPosting: { type: mongoose.Schema.Types.ObjectId, ref: 'JobPosting' },
    round: { type: Number, default: 1 },
    type: {
      type: String,
      enum: ['phone', 'video', 'in_person', 'technical', 'hr', 'panel'],
      default: 'video',
    },
    scheduledAt: { type: Date, required: true },
    duration: { type: Number, default: 60 }, // minutes
    meetingLink: { type: String },
    location: { type: String },
    interviewers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'no_show'],
      default: 'scheduled',
    },
    // Feedback
    overallRating: { type: Number, min: 1, max: 5 },
    recommendation: { type: String, enum: ['strong_yes', 'yes', 'maybe', 'no', 'strong_no'] },
    feedback: { type: String },
    scorecard: [scorecardItemSchema],
    // Meta
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

interviewSchema.index({ candidate: 1, scheduledAt: 1 });
interviewSchema.index({ interviewers: 1, scheduledAt: 1 });

interviewSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('Interview', interviewSchema);
