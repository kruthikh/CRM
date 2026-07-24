const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: {
      type: String,
      enum: ['super_admin', 'sales_manager', 'sales_executive', 'hr_manager', 'hr_executive', 'employee'],
      default: 'employee',
    },
    avatar: { type: String, default: '' },
    phone: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
    lastLogin: { type: Date },
    passwordChangedAt: { type: Date },
    refreshToken: { type: String, select: false },
    // Linked records
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    department: { type: String },
    designation: { type: String },
    // Preferences
    preferences: {
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
      notifications: { type: Boolean, default: true },
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  if (!this.isNew) this.passwordChangedAt = Date.now() - 1000;
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  return obj;
};

// Virtual: full name
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Soft-delete query helper
userSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) {
    this.where({ deletedAt: null });
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
