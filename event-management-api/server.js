const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

const userRoutes = require('./routes/userRoutes');
const systemControllers = require('./controllers/systemController');
const { protect, authorizeRoles } = require('./middleware/authMiddleware');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Auth Endpoint
app.use('/api/users', userRoutes);

// Core Applications Features Routing Links
app.get('/api/events', systemControllers.getAllEvents);
app.post('/api/events', protect, authorizeRoles('organizer', 'admin'), systemControllers.createEvent);
app.get('/api/events/analytics', protect, authorizeRoles('organizer', 'admin'), systemControllers.getDashboardMetrics);
app.put('/api/events/:id/approve', protect, authorizeRoles('admin'), systemControllers.approveEvent);

app.post('/api/venues', protect, authorizeRoles('admin'), systemControllers.createVenue);
app.get('/api/venues', systemControllers.getVenues);
app.put('/api/events/:id', protect, authorizeRoles('organizer', 'admin'), systemControllers.updateEvent);
app.delete('/api/events/:id', protect, authorizeRoles('admin'), systemControllers.deleteEvent);

app.post('/api/registrations', protect, authorizeRoles('attendee'), systemControllers.bookTicket);
app.put('/api/registrations/checkin', protect, authorizeRoles('organizer', 'admin'), systemControllers.checkInPass);
app.post('/api/events/rent-booth', protect, authorizeRoles('vendor'), systemControllers.rentBooth);

app.get('/api/wishlist', protect, systemControllers.getWishlist);
app.post('/api/wishlist/toggle', protect, systemControllers.toggleWishlist);

// Clean, basic status response that can never throw a 'next' runtime crash
app.use((err, req, res, next) => {
  return res.status(500).json({ message: err.message || 'Database registration error occurred.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server executing successfully inside port setting: ${PORT}`));