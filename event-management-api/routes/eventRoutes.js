const express = require('express');
const router = express.Router();
const { createEvent, getAllEvents, approveEvent, rentBooth, getOrganizerDashboard } = require('../controllers/eventController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/', getAllEvents);
router.post('/', protect, authorizeRoles('organizer', 'admin'), createEvent);
router.get('/dashboard', protect, authorizeRoles('organizer', 'admin'), getOrganizerDashboard);
router.put('/:id/approve', protect, authorizeRoles('admin'), approveEvent);
router.post('/rent-booth', protect, authorizeRoles('vendor'), rentBooth);

module.exports = router;