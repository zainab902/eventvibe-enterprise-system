import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const OrganizerDashboard = () => {
  const { token } = useContext(AuthContext);
  const [metrics, setMetrics] = useState([]);
  const [newEvent, setNewEvent] = useState({
    title: '', description: '', date: '', venueName: '',
    ticketTiers: [
      { name: 'General', price: 20, capacity: 100 },
      { name: 'VIP', price: 80, capacity: 20 }
    ]
  });

  useEffect(() => {
    fetch('http://localhost:5000/api/events/dashboard', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setMetrics(data))
      .catch(err => console.error(err));
  }, [token]);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(newEvent)
    });
    if (res.ok) {
      alert('Event Created Successfully without Venue Conflicts!');
      window.location.reload();
    } else {
      const errData = await res.json();
      alert(`Error: ${errData.error.message}`);
    }
  };

  return (
    <div className="dashboard">
      <h2>Organizer Administrative Console</h2>
      
      <form onSubmit={handleCreateEvent} className="event-form">
        <h3>Host an Upcoming Event Experience</h3>
        <input type="text" placeholder="Event Title" required onChange={e => setNewEvent({...newEvent, title: e.target.value})} />
        <textarea placeholder="Event Description" required onChange={e => setNewEvent({...newEvent, description: e.target.value})} />
        <input type="date" required onChange={e => setNewEvent({...newEvent, date: e.target.value})} />
        <input type="text" placeholder="Physical Venue Location Room" required onChange={e => setNewEvent({...newEvent, venueName: e.target.value})} />
        <button type="submit" className="action-btn">Publish Event Live</button>
      </form>

      <h3>Real-time Operational Metrics (Aggregation Results)</h3>
      <table className="metrics-table">
        <thead>
          <tr>
            <th>Event Title</th>
            <th>Tickets Registered</th>
            <th>Calculated Room Capacity Ratio</th>
          </tr>
        </thead>
        <tbody>
          {metrics.map(m => (
            <tr key={m._id}>
              <td>{m.title}</td>
              <td>{m.totalTicketsBooked} tickets</td>
              <td>{m.occupancyRatio.toFixed(1)}% Capacity Occupied</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OrganizerDashboard;