const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    date: { type: Date, required: true },
    checkIn: { type: Date },
    checkOut: { type: Date },
    workedHours: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['present', 'absent', 'half_day', 'on_leave', 'holiday', 'weekend'],
      default: 'present',
    },
    isLate: { type: Boolean, default: false },
    isEarlyExit: { type: Boolean, default: false },
    overtime: { type: Number, default: 0 }, // hours
    notes: { type: String },
    // IP / location tracking (optional)
    checkInIp: { type: String },
    checkOutIp: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Unique: one record per employee per day
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });
attendanceSchema.index({ date: 1, status: 1 });

// Auto-compute worked hours on save
attendanceSchema.pre('save', function (next) {
  if (this.checkIn && this.checkOut) {
    this.workedHours = parseFloat(
      ((this.checkOut - this.checkIn) / (1000 * 60 * 60)).toFixed(2)
    );
  }
  next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);
