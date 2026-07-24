const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String },
  phone: { type: String },
  designation: { type: String },
  isPrimary: { type: Boolean, default: false },
});

const clientSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    industry: { type: String },
    website: { type: String },
    logo: { type: String },
    // Contacts
    contacts: [contactSchema],
    // Address
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      postalCode: String,
    },
    // Billing
    billingEmail: { type: String, lowercase: true },
    billingAddress: {
      street: String,
      city: String,
      state: String,
      country: String,
      postalCode: String,
    },
    gstin: { type: String }, // Tax ID (configurable)
    pan: { type: String },
    // Linked records
    opportunities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' }],
    invoices: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' }],
    // Contract
    contractStartDate: { type: Date },
    contractEndDate: { type: Date },
    contractValue: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    // Status
    status: { type: String, enum: ['active', 'inactive', 'prospect', 'churned'], default: 'active' },
    accountManager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Meta
    notes: { type: String },
    tags: [{ type: String }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

clientSchema.index({ companyName: 1 });
clientSchema.index({ status: 1, accountManager: 1 });
clientSchema.index({ contractEndDate: 1 });

clientSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('Client', clientSchema);
