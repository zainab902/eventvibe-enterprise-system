import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const AttendeeCatalog = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const { token } = useContext(AuthContext);

  useEffect(() => {
    fetch('http://localhost:5000/api/events')
      .then(res => res.json())
      .then(data => setEvents(data))
      .catch(err => console.error('Error fetching stream:', err));
  }, []);

  const handleBookTicket = async (eventId, tierName) => {
    try {
      const response = await fetch('http://localhost:5000/api/registrations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ eventId, selectedTier: tierName })
      });
      const data = await response.json();
      if (response.ok) {
        alert('Ticket successfully confirmed! Enjoy your event.');
        // Refresh event data stream to sync remaining capacities
        window.location.reload();
      } else {
        alert(`Booking Error: ${data.error.message}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = events.filter(e => e.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <input 
        type="text" 
        placeholder="Search live experiences..." 
        className="search-bar" 
        onChange={(e) => setSearch(e.target.value)} 
      />
      <div className="grid">
        {filtered.map(event => (
          <div key={event._id} className="card">
            <h3>{event.title}</h3>
            <p>{event.description}</p>
            <small>📍 Venue: {event.venueName} | 📅 Date: {new Date(event.date).toLocaleDateString()}</small>
            <div className="tier-list">
              {event.ticketTiers.map(tier => (
                <div key={tier._id} className="tier-row">
                  <span>{tier.name} (${tier.price})</span>
                  <button 
                    disabled={tier.sold >= tier.capacity}
                    onClick={() => handleBookTicket(event._id, tier.name)}
                    className="book-btn"
                  >
                    {tier.sold >= tier.capacity ? 'Sold Out' : 'Book'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendeeCatalog;