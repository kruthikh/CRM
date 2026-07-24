const mongoose = require('mongoose');

const OPP_STAGES = ['Qualification', 'Needs Analysis', 'Proposal', 'Negotiation', 'Won', 'Lost'];

const opportunitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    // Source
    lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
    // Stage
    stage: { type: String, enum: OPP_STAGES, default: 'Qualification' },
    stageHistory: [
      {
        stage: { type: String },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    // Financials
    value: { type: Number, required: true, default: 0 },
    currency: { type: String, default: 'INR' },
    probability: { type: Number, min: 0, max: 100, default: 20 }, // % chance to close
    expectedCloseDate: { type: Date },
    actualCloseDate: { type: Date },
    // Outcome
    lostReason: { type: String },
    lostToCompetitor: { type: String },
    // Links
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    proposals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Proposal' }],
    invoices: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' }],
    // Meta
    description: { type: String },
    tags: [{ type: String }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

opportunitySchema.index({ stage: 1, assignedTo: 1 });
opportunitySchema.index({ expectedCloseDate: 1 });
opportunitySchema.index({ value: -1 });

opportunitySchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('Opportunity', opportunitySchema);
