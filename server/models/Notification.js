const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: [
        'lead_assigned', 'lead_overdue', 'deal_won', 'deal_lost',
        'proposal_accepted', 'proposal_rejected', 'invoice_overdue', 'payment_received',
        'leave_request', 'leave_approved', 'leave_rejected',
        'interview_scheduled', 'offer_letter', 'payroll_processed',
        'review_due', 'task_due', 'system',
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String },
    link: { type: String }, // Frontend route to navigate to
    // Related resource
    relatedTo: { type: String },
    relatedId: { type: mongoose.Schema.Types.ObjectId },
    // Status
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
    // Email
    emailSent: { type: Boolean, default: false },
    emailSentAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
