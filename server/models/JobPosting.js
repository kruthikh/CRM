const mongoose = require('mongoose');

const jobPostingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    department: { type: String, required: true },
    location: { type: String },
    type: { type: String, enum: ['full_time', 'part_time', 'contract', 'internship'], default: 'full_time' },
    experienceMin: { type: Number, default: 0 },
    experienceMax: { type: Number },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    currency: { type: String, default: 'INR' },
    description: { type: String },
    requirements: { type: String },
    responsibilities: { type: String },
    skills: [{ type: String }],
    status: { type: String, enum: ['draft', 'published', 'closed', 'on_hold'], default: 'draft' },
    visibility: { type: String, enum: ['internal', 'public'], default: 'public' },
    openings: { type: Number, default: 1 },
    applications: { type: Number, default: 0 },
    closingDate: { type: Date },
    hiringManager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

jobPostingSchema.index({ status: 1, department: 1 });
jobPostingSchema.index({ visibility: 1, status: 1 });

jobPostingSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('JobPosting', jobPostingSchema);
