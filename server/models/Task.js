const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  customerName: { type: String, required: true },
  customerPhone: { type: String },
  customerAddress: { type: String },
  status: { type: String, enum: ['pending', 'assigned', 'in-progress', 'completed', 'cancelled'], default: 'pending' },
  type: { type: String, enum: ['complaint', 'amc', 'repair', 'installation'], default: 'complaint' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  location: {
    lat: { type: Number },
    lng: { type: Number }
  },
  jobSheet: {
    workDone: { type: String },
    spareParts: [{ name: String, cost: Number }],
    totalCost: { type: Number },
    customerSignature: { type: String }, // Base64 or URL
    completionDate: { type: Date }
  },
  reports: [{
    text: { type: String },
    date: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

taskSchema.pre('save', async function() {
  if (this.jobSheet && this.jobSheet.spareParts) {
    this.jobSheet.totalCost = this.jobSheet.spareParts.reduce((sum, part) => sum + (part.cost || 0), 0);
  }
});

module.exports = mongoose.model('Task', taskSchema);
