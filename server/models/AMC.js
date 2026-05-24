const mongoose = require('mongoose');

const amcSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  customerPhone: { type: String },
  customerAddress: { type: String, required: true },
  engineer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  visitCount: { type: Number, default: 1 },
  date: { type: Date, default: Date.now },
  location: { type: String, required: true },
  details: { type: String },
  status: { type: String, enum: ['active', 'completed', 'expired'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('AMC', amcSchema);
