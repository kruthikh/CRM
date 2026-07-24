const AuditLog = require('../models/AuditLog');

/**
 * Creates an audit log entry.
 * Usage: await auditLog(req, 'CREATE', 'Lead', lead._id, null, lead);
 */
const auditLog = async (req, action, resource, resourceId, before = null, after = null, resourceLabel = '') => {
  try {
    const changes = [];
    if (before && after) {
      const beforeKeys = Object.keys(before);
      beforeKeys.forEach((key) => {
        if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
          changes.push({ field: key, from: before[key], to: after[key] });
        }
      });
    }

    await AuditLog.create({
      user: req.user?._id,
      userEmail: req.user?.email,
      action,
      resource,
      resourceId,
      resourceLabel,
      before: before ? sanitize(before) : undefined,
      after: after ? sanitize(after) : undefined,
      changes,
      ip: req.ip || req.headers['x-forwarded-for'],
      userAgent: req.headers['user-agent'],
    });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
};

// Remove sensitive fields from audit log snapshots
const sanitize = (obj) => {
  if (!obj) return obj;
  const clone = typeof obj.toObject === 'function' ? obj.toObject() : { ...obj };
  delete clone.password;
  delete clone.refreshToken;
  delete clone.bankDetails;
  delete clone.aadhaarNumber;
  return clone;
};

module.exports = auditLog;
