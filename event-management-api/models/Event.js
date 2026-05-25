const mongoose = require('mongoose');

const ticketTierSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  capacity: { type: Number, required: true },
  sold: { type: Number, default: 0 }
});

const boothSchema = new mongoose.Schema({
  boothNumber: { type: String, required: true },
  price: { type: Number, required: true },
  isRented: { type: Boolean, default: false },
  rentedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
});

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  venue: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', required: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ticketTiers: [ticketTierSchema],
  booths: [boothSchema],
  isApproved: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);