const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent', 'late'], default: 'present' },
  checkIn: { type: Date },
  checkOut: { type: Date },
  location: {
    lat: { type: Number },
    lng: { type: Number }
  },
  distanceFromOffice: { type: Number } // in meters
}, { timestamps: true });

// Ensure one attendance per day per user
attendanceSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
