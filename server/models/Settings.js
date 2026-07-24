const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    // Singleton – only one settings document per company
    companyName: { type: String, default: 'Consultancy CRM' },
    companyEmail: { type: String },
    companyPhone: { type: String },
    companyWebsite: { type: String },
    companyAddress: {
      street: String, city: String, state: String, country: String, postalCode: String,
    },
    logo: { type: String },
    favicon: { type: String },
    // Branding for PDFs
    primaryColor: { type: String, default: '#0A2342' },
    secondaryColor: { type: String, default: '#1E3A5F' },
    accentColor: { type: String, default: '#D4A017' },
    taxId: { type: String }, // GST/VAT/EIN etc.
    // Currency
    defaultCurrency: { type: String, default: 'INR' },
    currencySymbol: { type: String, default: '₹' },
    // Modules
    departments: [{ type: String }],
    designations: [{ type: String }],
    // Leave policies
    leavePolicy: {
      casual: { type: Number, default: 12 },
      sick: { type: Number, default: 12 },
      earned: { type: Number, default: 15 },
      unpaid: { type: Number, default: 0 },
    },
    workingDaysPerWeek: { type: Number, default: 5 },
    workStartTime: { type: String, default: '09:00' },
    workEndTime: { type: String, default: '18:00' },
    // Sales pipeline stages (customizable)
    leadStages: {
      type: [String],
      default: ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'],
    },
    opportunityStages: {
      type: [String],
      default: ['Qualification', 'Needs Analysis', 'Proposal', 'Negotiation', 'Won', 'Lost'],
    },
    // Financial year
    fiscalYearStart: { type: String, default: 'April' },
    // Notifications
    emailNotifications: { type: Boolean, default: true },
    // Meta
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
