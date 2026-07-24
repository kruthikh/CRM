const mongoose = require('mongoose');

const leaveBalanceSchema = new mongoose.Schema({
  type: { type: String, required: true },
  allocated: { type: Number, default: 0 },
  used: { type: Number, default: 0 },
  pending: { type: Number, default: 0 },
  balance: { type: Number, default: 0 },
  year: { type: Number, default: () => new Date().getFullYear() },
});

const leaveSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    leaveType: {
      type: String,
      enum: ['casual', 'sick', 'earned', 'unpaid', 'maternity', 'paternity', 'bereavement', 'other'],
      required: true,
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalDays: { type: Number },
    isHalfDay: { type: Boolean, default: false },
    halfDayPeriod: { type: String, enum: ['morning', 'afternoon'] },
    reason: { type: String, required: true },
    // Approval workflow
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    rejectedReason: { type: String },
    // Attachments (sick note, etc.)
    attachments: [{ url: String, name: String }],
    // Meta
    appliedAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Compute total days
leaveSchema.pre('save', function (next) {
  if (this.startDate && this.endDate) {
    const diff = (this.endDate - this.startDate) / (1000 * 60 * 60 * 24) + 1;
    this.totalDays = this.isHalfDay ? 0.5 : diff;
  }
  next();
});

leaveSchema.index({ employee: 1, status: 1 });
leaveSchema.index({ startDate: 1, endDate: 1 });
leaveSchema.index({ approvedBy: 1, status: 1 });

leaveSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

const leaveBalanceModel = mongoose.model('LeaveBalance', leaveBalanceSchema);
const leaveModel = mongoose.model('Leave', leaveSchema);

module.exports = { Leave: leaveModel, LeaveBalance: leaveBalanceModel };
