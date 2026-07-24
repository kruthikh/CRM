const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    userEmail: { type: String }, // denormalized for log integrity
    action: {
      type: String,
      enum: ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'EXPORT', 'IMPORT', 'VIEW'],
      required: true,
    },
    resource: { type: String, required: true }, // e.g. "Lead", "Employee", "Invoice"
    resourceId: { type: mongoose.Schema.Types.ObjectId },
    resourceLabel: { type: String }, // Human readable, e.g. "John Doe - Lead"
    before: { type: mongoose.Schema.Types.Mixed }, // state before change
    after: { type: mongoose.Schema.Types.Mixed },  // state after change
    changes: [{ field: String, from: mongoose.Schema.Types.Mixed, to: mongoose.Schema.Types.Mixed }],
    ip: { type: String },
    userAgent: { type: String },
    status: { type: String, enum: ['success', 'failure'], default: 'success' },
    errorMessage: { type: String },
  },
  { timestamps: true }
);

auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ resource: 1, resourceId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
