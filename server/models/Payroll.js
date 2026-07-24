const mongoose = require('mongoose');

const payComponentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['earning', 'deduction'], required: true },
  amount: { type: Number, required: true },
});

const payrollSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
    // Pay components (copied from employee salary structure at run time)
    components: [payComponentSchema],
    // Computed totals
    grossEarnings: { type: Number, default: 0 },
    totalDeductions: { type: Number, default: 0 },
    netPay: { type: Number, default: 0 },
    // Adjustments
    lossOfPayDays: { type: Number, default: 0 },
    lopDeduction: { type: Number, default: 0 },
    overtimePay: { type: Number, default: 0 },
    bonus: { type: Number, default: 0 },
    // Attendance snapshot
    workingDays: { type: Number, default: 0 },
    presentDays: { type: Number, default: 0 },
    paidLeaveDays: { type: Number, default: 0 },
    // Status
    status: { type: String, enum: ['draft', 'processed', 'approved', 'paid'], default: 'draft' },
    processedAt: { type: Date },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    paidAt: { type: Date },
    paymentMethod: { type: String, enum: ['bank_transfer', 'cheque', 'cash'], default: 'bank_transfer' },
    // Payslip
    slipUrl: { type: String },
    // Meta
    remarks: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Unique payroll per employee per month/year
payrollSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });
payrollSchema.index({ year: 1, month: 1, status: 1 });

// Auto-compute totals
payrollSchema.pre('save', function (next) {
  if (this.isModified('components') || this.isModified('lopDeduction') || this.isModified('overtimePay') || this.isModified('bonus')) {
    let grossEarnings = 0, totalDeductions = 0;
    this.components.forEach((c) => {
      if (c.type === 'earning') grossEarnings += c.amount;
      else totalDeductions += c.amount;
    });
    this.grossEarnings = grossEarnings + (this.overtimePay || 0) + (this.bonus || 0);
    this.totalDeductions = totalDeductions + (this.lopDeduction || 0);
    this.netPay = this.grossEarnings - this.totalDeductions;
  }
  next();
});

module.exports = mongoose.model('Payroll', payrollSchema);
