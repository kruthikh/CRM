const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  enrolledAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  status: { type: String, enum: ['enrolled', 'in_progress', 'completed', 'dropped'], default: 'enrolled' },
  score: { type: Number },
  certificateUrl: { type: String },
});

const trainingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    category: { type: String }, // e.g. "Technical", "Soft Skills", "Compliance"
    provider: { type: String },
    format: { type: String, enum: ['online', 'classroom', 'self_paced', 'workshop'], default: 'online' },
    duration: { type: Number }, // hours
    startDate: { type: Date },
    endDate: { type: Date },
    cost: { type: Number, default: 0 },
    maxParticipants: { type: Number },
    status: { type: String, enum: ['upcoming', 'ongoing', 'completed', 'cancelled'], default: 'upcoming' },
    enrollments: [enrollmentSchema],
    materials: [{ name: String, url: String }],
    tags: [{ type: String }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

trainingSchema.index({ status: 1, category: 1 });
trainingSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('Training', trainingSchema);
