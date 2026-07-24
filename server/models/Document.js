const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    category: {
      type: String,
      enum: ['id_proof', 'contract', 'offer_letter', 'payslip', 'certificate', 'resume', 'proposal', 'invoice', 'other'],
      default: 'other',
    },
    fileUrl: { type: String, required: true },
    publicId: { type: String }, // Cloudinary public ID for deletion
    fileType: { type: String }, // MIME type
    fileSize: { type: Number }, // bytes
    // Polymorphic owner
    ownerType: { type: String, enum: ['Employee', 'Candidate', 'Client', 'Lead'], required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'ownerType' },
    // Folder structure
    folder: { type: String }, // e.g. "EMP-001/contracts"
    // Access
    isConfidential: { type: Boolean, default: false },
    accessibleTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // for restricted docs
    // Meta
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

documentSchema.index({ ownerId: 1, ownerType: 1 });
documentSchema.index({ category: 1 });

documentSchema.pre(/^find/, function (next) {
  if (!this._skipDeletedFilter) this.where({ deletedAt: null });
  next();
});

module.exports = mongoose.model('Document', documentSchema);
