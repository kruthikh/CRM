const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  method: { type: String, enum: ['bank_transfer', 'cheque', 'cash', 'online', 'other'], default: 'bank_transfer' },
  reference: { type: String },
  notes: { type: String },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

const invoiceLineSchema = new mongoose.Schema({
  description: { type: String, required: true },
  quantity: { type: Number, required: true, min: 0 },
  unitPrice: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0 },
  taxRate: { type: Number, default: 18 },
  amount: { type: Number },
});

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, unique: true },
    // Relations
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity' },
    proposal: { type: mongoose.Schema.Types.ObjectId, ref: 'Proposal' },
    // Line items & totals
    lineItems: [invoiceLineSchema],
    subtotal: { type: Number, default: 0 },
    totalDiscount: { type: Number, default: 0 },
    totalTax: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    amountPaid: { type: Number, default: 0 },
    balanceDue: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    // Status
    status: {
      type: String,
      enum: ['Draft', 'Sent', 'Partially Paid', 'Paid', 'Overdue', 'Cancelled'],
      default: 'Draft',
    },
    // Dates
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date },
    sentAt: { type: Date },
    paidAt: { type: Date },
    // Payments
    payments: [paymentSchema],
    // PDF
    pdfUrl: { type: String },
    // Notes
    notes: { type: String },
    terms: { type: String },
    // Meta
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

invoiceSchema.index({ client: 1, status: 1 });
invoiceSchema.index({ invoiceNumber: 1 });
invoiceSchema.index({ dueDate: 1, status: 1 });

invoiceSchema.pre('save', async function (next) {
  if (!this.invoiceNumber) {
    const count = await this.constructor.countDocuments();
    this.invoiceNumber = `INV-${String(count + 1).padStart(5, '0')}`;
  }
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
  if (this.isModified('payments') || this.isModified('grandTotal')) {
    this.amountPaid = this.payments.reduce((s, p) => s + p.amount, 0);
    this.balanceDue = this.grandTotal - this.amountPaid;
    if (this.balanceDue <= 0) this.status = 'Paid';
    else if (this.amountPaid > 0) this.status = 'Partially Paid';
  }
  next();
});

invoiceSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);
