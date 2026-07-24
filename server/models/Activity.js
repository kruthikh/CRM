const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['call', 'email', 'meeting', 'note', 'task', 'status_change', 'file_upload', 'system'],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String },
    outcome: { type: String },
    dueDate: { type: Date },
    completedAt: { type: Date },
    isCompleted: { type: Boolean, default: false },
    isOverdue: { type: Boolean, default: false },
    // Polymorphic reference
    relatedTo: { type: String, enum: ['Lead', 'Opportunity', 'Client', 'Candidate', 'Employee'], required: true },
    relatedId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'relatedTo' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

activitySchema.index({ relatedId: 1, relatedTo: 1, createdAt: -1 });
activitySchema.index({ assignedTo: 1, dueDate: 1, isCompleted: 1 });

module.exports = mongoose.model('Activity', activitySchema);
