const mongoose = require('mongoose');

const salaryComponentSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g. "Basic", "HRA", "Special Allowance"
  type: { type: String, enum: ['earning', 'deduction'], default: 'earning' },
  calculationType: { type: String, enum: ['fixed', 'percentage'], default: 'fixed' },
  value: { type: Number, required: true }, // fixed amount OR % of basic
});

const onboardingChecklistSchema = new mongoose.Schema({
  item: { type: String },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
  completedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

const employeeSchema = new mongoose.Schema(
  {
    employeeCode: { type: String, unique: true },
    // Personal info
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'] },
    bloodGroup: { type: String },
    avatar: { type: String },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      postalCode: String,
    },
    emergencyContacts: [
      {
        name: String,
        relationship: String,
        phone: String,
      },
    ],
    // Employment
    department: { type: String, required: true },
    designation: { type: String, required: true },
    employmentType: { type: String, enum: ['full_time', 'part_time', 'contract', 'intern'], default: 'full_time' },
    joiningDate: { type: Date, required: true },
    confirmationDate: { type: Date },
    probationPeriod: { type: Number, default: 90 }, // days
    reportingManager: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    location: { type: String },
    // Salary
    salaryStructure: [salaryComponentSchema],
    ctc: { type: Number }, // Annual CTC
    // Linked user account
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Candidate source
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate' },
    // Documents
    documents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
    // Onboarding
    onboardingChecklist: [onboardingChecklistSchema],
    onboardingComplete: { type: Boolean, default: false },
    // Status
    status: {
      type: String,
      enum: ['active', 'on_leave', 'notice_period', 'terminated', 'resigned'],
      default: 'active',
    },
    terminatedAt: { type: Date },
    terminationReason: { type: String },
    // Bank details
    bankDetails: {
      accountNumber: { type: String, select: false },
      ifscCode: { type: String },
      bankName: { type: String },
      accountHolderName: { type: String },
    },
    // Tax & compliance
    panNumber: { type: String },
    aadhaarNumber: { type: String, select: false },
    pfAccountNumber: { type: String },
    uanNumber: { type: String },
    // Meta
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

employeeSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Auto-generate employee code
employeeSchema.pre('save', async function (next) {
  if (!this.employeeCode) {
    const count = await this.constructor.countDocuments();
    this.employeeCode = `EMP-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

employeeSchema.index({ department: 1, status: 1 });
employeeSchema.index({ designation: 1 });
employeeSchema.index({ reportingManager: 1 });
employeeSchema.index({ employeeCode: 1 });

employeeSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('Employee', employeeSchema);
