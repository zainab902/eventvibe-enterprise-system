const express = require('express');
const router = express.Router();
const { bookTicket, checkInPass } = require('../controllers/registrationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.post('/', protect, authorizeRoles('attendee'), bookTicket);
router.put('/gate-checkin', protect, authorizeRoles('organizer', 'admin'), checkInPass);

module.exports = router;