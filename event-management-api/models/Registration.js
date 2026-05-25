const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  selectedTier: { type: String, required: true },
  promoApplied: { type: String, default: null },
  finalPricePaid: { type: Number, required: true },
  qrPassHash: { type: String, required: true, unique: true },
  checkedIn: { type: Boolean, default: false },
  checkedInAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Registration', registrationSchema);