const Event = require('../models/Event');
const Venue = require('../models/Venue');
const Registration = require('../models/Registration');
const Wishlist = require('../models/Wishlist');
const crypto = require('crypto');

// --- VENUE MANAGEMENT (Admin setup requirement) ---
exports.createVenue = async (req, res) => {
  try {
    const venue = await Venue.create(req.body);
    return res.status(201).json(venue);
  } catch (error) { return res.status(500).json({ message: error.message }); }
};

exports.getVenues = async (req, res) => {
  try {
    const venues = await Venue.find({});
    return res.status(200).json(venues);
  } catch (error) { return res.status(500).json({ message: error.message }); }
};

// --- EVENT CONTROLLERS (Conflict verification check built-in) ---
exports.createEvent = async (req, res) => {
  try {
    const { title, description, date, venueId, ticketTiers, booths } = req.body;
    const conflict = await Event.findOne({ venue: venueId, date: new Date(date) });
    if (conflict) {
      return res.status(409).json({ message: 'Conflict Error: Venue room already booked on this date.' });
    }
    const event = new Event({
      title, description, date, venue: venueId, organizer: req.user._id, ticketTiers, booths
    });
    await event.save();
    return res.status(201).json(event);
  } catch (error) { return res.status(500).json({ message: error.message }); }
};

exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find({}).populate('venue').populate('organizer', 'name');
    return res.status(200).json(events);
  } catch (error) { return res.status(500).json({ message: error.message }); }
};

exports.approveEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    return res.status(200).json(event);
  } catch (error) { return res.status(500).json({ message: error.message }); }
};

// --- TICKET PROCESSING (With discount rules & hash codes) ---
exports.bookTicket = async (req, res) => {
  try {
    const { eventId, selectedTier, promoCode } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found.' });

    const tier = event.ticketTiers.find(t => t.name === selectedTier);
    if (!tier || tier.sold >= tier.capacity) {
      return res.status(400).json({ message: 'Selected tier is sold out or invalid.' });
    }

    let price = tier.price;
    if (promoCode === 'SAVE10') price *= 0.90;

    tier.sold += 1;
    await event.save();

    const passHash = crypto.createHash('sha256').update(`${req.user._id}-${eventId}-${Date.now()}`).digest('hex');
    const ticket = await Registration.create({
      user: req.user._id, event: eventId, selectedTier, promoApplied: promoCode || null, finalPricePaid: price, qrPassHash: passHash
    });
    return res.status(201).json(ticket);
  } catch (error) { return res.status(500).json({ message: error.message }); }
};

exports.checkInPass = async (req, res) => {
  try {
    const { qrPassHash } = req.body;
    const ticket = await Registration.findOne({ qrPassHash });
    if (!ticket) return res.status(404).json({ message: 'Invalid ticket validation hash.' });
    if (ticket.checkedIn) return res.status(400).json({ message: 'Ticket already verified.' });

    ticket.checkedIn = true;
    ticket.checkedInAt = new Date();
    await ticket.save();
    return res.status(200).json({ message: 'Check-in processed successfully.', ticket });
  } catch (error) { return res.status(500).json({ message: error.message }); }
};

// --- EXHIBITION BOOTHS (Vendor control module) ---
exports.rentBooth = async (req, res) => {
  try {
    const { eventId, boothNumber } = req.body;
    const event = await Event.findById(eventId);
    const booth = event?.booths.find(b => b.boothNumber === boothNumber);
    if (!booth || booth.isRented) return res.status(400).json({ message: 'Booth unavailable.' });

    booth.isRented = true;
    booth.rentedBy = req.user._id;
    await event.save();
    return res.status(200).json({ message: 'Booth allocation successful.', event });
  } catch (error) { return res.status(500).json({ message: error.message }); }
};

// --- WISHLIST MANAGEMENT (Attendee bookmarks requirement) ---
exports.toggleWishlist = async (req, res) => {
  try {
    const { eventId } = req.body;
    let list = await Wishlist.findOne({ user: req.user._id });
    if (!list) list = new Wishlist({ user: req.user._id, events: [] });

    const idx = list.events.indexOf(eventId);
    if (idx > -1) list.events.splice(idx, 1);
    else list.events.push(eventId);

    await list.save();
    return res.status(200).json(list);
  } catch (error) { return res.status(500).json({ message: error.message }); }
};

exports.getWishlist = async (req, res) => {
  try {
    const list = await Wishlist.findOne({ user: req.user._id }).populate({ path: 'events', populate: { path: 'venue' } });
    return res.status(200).json(list ? list.events : []);
  } catch (error) { return res.status(500).json({ message: error.message }); }
};

// --- ANALYTICS INSIGHTS REPORT ENGINE ---
exports.getDashboardMetrics = async (req, res) => {
  try {
    const metrics = await Event.aggregate([
      { $match: { organizer: req.user._id } },
      { $lookup: { from: 'registrations', localField: '_id', foreignField: 'event', as: 'sales' } },
      {
        $project: {
          title: 1, date: 1,
          totalTicketsSold: { $size: '$sales' },
          grossRevenue: { $sum: '$sales.finalPricePaid' },
          checkedInCount: { $size: { $filter: { input: '$sales', as: 's', cond: { $eq: ['$$s.checkedIn', true] } } } }
        }
      }
    ]);
    return res.status(200).json(metrics);
  } catch (error) { return res.status(500).json({ message: error.message }); }
};
// --- ADDITIONAL CRUD: UPDATE EVENT DETAILS (Organizer or Admin) ---
exports.updateEvent = async (req, res) => {
  try {
    const { title, description, date } = req.body;
    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      { title, description, date: new Date(date) },
      { new: true, runValidators: true }
    );
    if (!updatedEvent) return res.status(404).json({ message: 'Target event not found.' });
    return res.status(200).json(updatedEvent);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// --- ADDITIONAL CRUD: DELETE EVENT FROM DATABASE (Admin Only restriction) ---
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Target event not found.' });
    
    await Event.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: 'Event successfully purged from MongoDB records.' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};