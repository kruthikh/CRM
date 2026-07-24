const mongoose = require('mongoose');

const lineItemSchema = new mongoose.Schema({
  description: { type: String, required: true },
  quantity: { type: Number, required: true, min: 0 },
  unitPrice: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0, min: 0, max: 100 }, // percent
  taxRate: { type: Number, default: 18, min: 0 }, // percent (GST default 18%)
  amount: { type: Number }, // computed
});

const proposalVersionSchema = new mongoose.Schema({
  versionNumber: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lineItems: [lineItemSchema],
  subtotal: Number,
  totalDiscount: Number,
  totalTax: Number,
  grandTotal: Number,
  notes: String,
  pdfUrl: String,
});

const proposalSchema = new mongoose.Schema(
  {
    proposalNumber: { type: String, unique: true },
    title: { type: String, required: true },
    // Relations
    opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    // Current version
    lineItems: [lineItemSchema],
    subtotal: { type: Number, default: 0 },
    totalDiscount: { type: Number, default: 0 },
    totalTax: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    // Status
    status: {
      type: String,
      enum: ['Draft', 'Sent', 'Viewed', 'Accepted', 'Rejected'],
      default: 'Draft',
    },
    validUntil: { type: Date },
    sentAt: { type: Date },
    viewedAt: { type: Date },
    acceptedAt: { type: Date },
    rejectedAt: { type: Date },
    rejectedReason: { type: String },
    // PDF
    pdfUrl: { type: String },
    // Versions
    versions: [proposalVersionSchema],
    currentVersion: { type: Number, default: 1 },
    // Content
    coverLetter: { type: String },
    terms: { type: String },
    notes: { type: String },
    // Meta
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

proposalSchema.index({ client: 1, status: 1 });
proposalSchema.index({ proposalNumber: 1 });

// Auto-generate proposal number
proposalSchema.pre('save', async function (next) {
  if (!this.proposalNumber) {
    const count = await this.constructor.countDocuments();
    this.proposalNumber = `PROP-${String(count + 1).padStart(5, '0')}`;
  }
  // Compute totals
  if (this.isModified('lineItems')) {
    let subtotal = 0, totalDiscount = 0, totalTax = 0;
    this.lineItems.forEach((item) => {
      const base = item.quantity * item.unitPrice;
      const discAmt = (base * item.discount) / 100;
      const afterDisc = base - discAmt;
      const taxAmt = (afterDisc * item.taxRate) / 100;
      item.amount = afterDisc + taxAmt;
      subtotal += base;
      totalDiscount += discAmt;
      totalTax += taxAmt;
    });
    this.subtotal = subtotal;
    this.totalDiscount = totalDiscount;
    this.totalTax = totalTax;
    this.grandTotal = subtotal - totalDiscount + totalTax;
  }
  next();
});

proposalSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('Proposal', proposalSchema);
