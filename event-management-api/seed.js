// 📄 event-management-api/seed.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Venue = require('./models/Venue');

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventvibe_db')
  .then(async () => {
    console.log('MongoDB Connected for seeding...');
    
    // Purane venues clear karein
    await Venue.deleteMany({});
    
    // Naye dynamic validation locations create karein
    const dummyVenues = [
      { name: 'Exhibition Hall A', address: 'Downtown Convention Center', capacity: 500, rentalPrice: 1200 },
      { name: 'Conference Room 404', address: 'Tech Hub Building, 4th Floor', capacity: 80, rentalPrice: 350 },
      { name: 'Rooftop Lounge', address: 'Grand Horizon Hotel', capacity: 150, rentalPrice: 750 }
    ];

    await Venue.insertMany(dummyVenues);
    console.log('✅ Success: 3 Locations successfully added to your MongoDB database!');
    process.exit();
  })
  .catch(err => {
    console.error('Seeding crashed:', err);
    process.exit(1);
  });