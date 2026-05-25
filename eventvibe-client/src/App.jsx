import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from './context/AuthContext';
import AuthPage from './components/AuthPage';

function App() {
  const { user, token, logout } = useContext(AuthContext);
  const [events, setEvents] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [venues, setVenues] = useState([]);
  const [metrics, setMetrics] = useState([]);
  const [promo, setPromo] = useState('');

  // Editing state elements for CRUD Updates
  const [editingEventId, setEditingEventId] = useState(null);
  const [editFormData, setEditFormData] = useState({ title: '', description: '', date: '' });

  const [newEvent, setNewEvent] = useState({ 
    title: '', description: '', date: '', venueId: '', 
    ticketTiers: [{ name: 'General', price: 50, capacity: 100 }, { name: 'VIP', price: 150, capacity: 10 }], 
    booths: [{ boothNumber: 'A1', price: 200 }, { boothNumber: 'B1', price: 300 }] 
  });

  const loadData = () => {
    fetch('http://localhost:5000/api/events').then(res => res.json()).then(setEvents).catch(err => console.error(err));
    fetch('http://localhost:5000/api/venues').then(res => res.json()).then(setVenues).catch(err => console.error(err));
      
    if (token && user) {
      if (user.role === 'attendee') {
        fetch('http://localhost:5000/api/wishlist', { headers: { 'Authorization': `Bearer ${token}` } }).then(res => res.json()).then(setWishlist).catch(err => console.error(err));
      }
      if (user.role === 'organizer' || user.role === 'admin') {
        fetch('http://localhost:5000/api/events/analytics', { headers: { 'Authorization': `Bearer ${token}` } }).then(res => res.json()).then(setMetrics).catch(err => console.error(err));
      }
    }
  };

  useEffect(() => { loadData(); }, [token, user]);

  const toggleWishlist = async (eventId) => {
    await fetch('http://localhost:5000/api/wishlist/toggle', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ eventId }) });
    loadData();
  };

  const purchaseTicket = async (eventId, tierName) => {
    const res = await fetch('http://localhost:5000/api/registrations', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ eventId, selectedTier: tierName, promoCode: promo }) });
    const data = await res.json();
    alert(res.ok ? `Success! QR Pass:\n${data.qrPassHash}` : `Error: ${data.message}`);
    loadData();
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(newEvent) });
    if (res.ok) { alert('Event Created Successfully!'); loadData(); } else { const data = await res.json(); alert(`Error: ${data.message}`); }
  };

  const handleApproveEvent = async (eventId) => {
    const res = await fetch(`http://localhost:5000/api/events/${eventId}/approve`, { method: 'PUT', headers: { 'Authorization': `Bearer ${token}` } });
    if (res.ok) { alert('Event Approved!'); loadData(); }
  };

  // 📝 [CRUD - UPDATE ACTION]
  const handleUpdateEvent = async (e) => {
    e.preventDefault();
    const res = await fetch(`http://localhost:5000/api/events/${editingEventId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(editFormData)
    });
    if (res.ok) {
      alert('Event Details Updated Successfully!');
      setEditingEventId(null);
      loadData();
    }
  };

  // 🗑️ [CRUD - DELETE ACTION]
  const handleDeleteEvent = async (eventId) => {
    if (window.confirm('Are you absolutely sure you want to permanently delete this event from MongoDB?')) {
      const res = await fetch(`http://localhost:5000/api/events/${eventId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert('Event records permanently dropped from collection database.');
        loadData();
      }
    }
  };

  if (!user) return <div style={{ background: '#0d1117', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'sans-serif' }}><AuthPage /></div>;

  return (
    <div style={{ background: '#0d1117', minHeight: '100vh', padding: '30px', color: 'white', fontFamily: 'sans-serif', boxSizing: 'border-box' }}>
      
      {/* HEADER ROW */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1f2937', paddingBottom: '20px' }}>
        <h2>EventVibe Enterprise System</h2>
        <div>
          <span style={{ background: '#1f2937', padding: '8px 15px', borderRadius: '20px', marginRight: '15px', fontSize: '14px' }}>
            User: <strong>{user.name}</strong> (<span style={{ color: '#ff4a5a', fontWeight: 'bold' }}>{user.role.toUpperCase()}</span>)
          </span>
          <button onClick={logout} style={{ background: '#ff4a5a', border: 'none', color: 'white', padding: '8px 15px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Sign Out</button>
        </div>
      </header>

      {/* --- INLINE EDIT OVERLAY IN FULL ENGLISH (CRUD UPDATE MODAL FORM) --- */}
      {editingEventId && (
        <div style={{ background: 'rgba(0,0,0,0.8)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <form onSubmit={handleUpdateEvent} style={{ background: '#111827', padding: '30px', borderRadius: '10px', width: '400px', border: '1px solid #ff4a5a' }}>
            <h4 style={{ color: '#ff4a5a', marginTop: 0 }}>Update Event Metadata Parameters</h4>
            <label style={{ fontSize: '12px' }}>Modify Title</label>
            <input type="text" value={editFormData.title} required onChange={e => setEditFormData({...editFormData, title: e.target.value})} style={{ width: '100%', padding: '10px', background: '#1f2937', color: 'white', border: '1px solid #374151', borderRadius: '5px', marginBottom: '15px' }} />
            
            <label style={{ fontSize: '12px' }}>Modify Description</label>
            <textarea value={editFormData.description} required onChange={e => setEditFormData({...editFormData, description: e.target.value})} style={{ width: '100%', padding: '10px', background: '#1f2937', color: 'white', border: '1px solid #374151', borderRadius: '5px', marginBottom: '15px', height: '60px' }} />
            
            <label style={{ fontSize: '12px' }}>Modify Date</label>
            <input type="date" required onChange={e => setEditFormData({...editFormData, date: e.target.value})} style={{ width: '100%', padding: '10px', background: '#1f2937', color: 'white', border: '1px solid #374151', borderRadius: '5px', marginBottom: '20px' }} />
            
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" style={{ flex: 1, padding: '10px', background: '#10b981', border: 'none', color: 'white', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>Save Changes</button>
              <button type="button" onClick={() => setEditingEventId(null)} style={{ flex: 1, padding: '10px', background: '#374151', border: 'none', color: 'white', borderRadius: '5px', cursor: 'pointer' }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* --- DATABASE LISTINGS CORE RENDER (READ & UPDATE & DELETE CONTROLS) --- */}
      {(user.role === 'attendee' || user.role === 'admin' || user.role === 'vendor' || user.role === 'organizer') && (
        <section style={{ marginTop: '30px' }}>
          <h3>🎟️ Live Database Event Records</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
            {events.map(ev => (
              <div key={ev._id} style={{ background: '#111827', padding: '20px', borderRadius: '8px', border: '1px solid #1f2937' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ margin: '0' }}>{ev.title}</h4>
                  <span style={{ fontSize: '11px', padding: '3px 8px', borderRadius: '10px', background: ev.isApproved ? '#10b981' : '#f59e0b', color: 'white' }}>
                    {ev.isApproved ? 'Approved' : 'Pending'}
                  </span>
                </div>
                <p style={{ color: '#9ca3af', fontSize: '14px', margin: '10px 0' }}>{ev.description}</p>
                <small style={{ color: '#9ca3af' }}>📍 Venue: {ev.venue?.name || 'Standard Space Hall'}</small>

                {/* ADMINISTRATIVE ACTION WORKSPACES */}
                <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  
                  {/* UPDATE INTERACTION ENGINE (Accessible by Organizer ownership tokens or Admin profiles) */}
                  {(user.role === 'organizer' || user.role === 'admin') && (
                    <button onClick={() => { setEditingEventId(ev._id); setEditFormData({ title: ev.title, description: ev.description, date: ev.date }); }} style={{ width: '100%', padding: '6px', background: '#3b82f6', border: 'none', color: 'white', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
                      ✏️ Update Event Details
                    </button>
                  )}

                  {/* DELETION INTERACTION PIPELINE (Admin Restricted Super-User Access Token Rules) */}
                  {user.role === 'admin' && (
                    <>
                      {!ev.isApproved && (
                        <button onClick={() => handleApproveEvent(ev._id)} style={{ width: '100%', padding: '6px', background: '#f59e0b', border: 'none', color: 'black', fontWeight: 'bold', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}>
                          ✓ Approve Listing Content
                        </button>
                      )}
                      <button onClick={() => handleDeleteEvent(ev._id)} style={{ width: '100%', padding: '6px', background: '#e11d48', border: 'none', color: 'white', fontWeight: 'bold', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}>
                        🗑️ Delete Event Record
                      </button>
                    </>
                  )}
                </div>

                {/* ATTENDEE BOOKING MODULE LAYER */}
                {user.role === 'attendee' && (
                  <div style={{ marginTop: '15px' }}>
                    <button onClick={() => toggleWishlist(ev._id)} style={{ width: '100%', padding: '8px', background: wishlist.includes(ev._id) ? '#ff4a5a' : '#374151', border: 'none', color: 'white', borderRadius: '5px', cursor: 'pointer', marginBottom: '10px' }}>
                      {wishlist.includes(ev._id) ? '❤️ Wishlisted' : '🤍 Save to Wishlist'}
                    </button>
                    {ev.ticketTiers?.map(t => (
                      <button key={t.name} onClick={() => purchaseTicket(ev._id, t.name)} style={{ width: '100%', padding: '6px', marginTop: '5px', background: '#10b981', border: 'none', color: 'white', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                        Reserve {t.name} Tier (${t.price})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* --- FORMS & COMPLEX AGGREGATION INSIGHTS WORKSPACE (Create Layer) --- */}
      {(user.role === 'organizer' || user.role === 'admin') && (
        <section style={{ marginTop: '40px', borderTop: '1px solid #1f2937', paddingTop: '30px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', alignItems: 'start' }}>
            
            <form onSubmit={handleCreateEvent} style={{ background: '#111827', padding: '25px', borderRadius: '8px', border: '1px solid #1f2937' }}>
              <h4 style={{ margin: '0 0 15px 0', color: '#ff4a5a' }}>📅 Schedule Conflict-Checked Event (CRUD - Create)</h4>
              <input type="text" placeholder="Event Title" required onChange={e => setNewEvent({...newEvent, title: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '15px', background: '#1f2937', color: 'white', border: '1px solid #374151', borderRadius: '5px', boxSizing: 'border-box' }} />
              <textarea placeholder="Event Description" required onChange={e => setNewEvent({...newEvent, description: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '15px', background: '#1f2937', color: 'white', border: '1px solid #374151', borderRadius: '5px', boxSizing: 'border-box', height: '60px' }} />
              <input type="date" required onChange={e => setNewEvent({...newEvent, date: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '15px', background: '#1f2937', color: 'white', border: '1px solid #374151', borderRadius: '5px', boxSizing: 'border-box' }} />
              <select required onChange={e => setNewEvent({...newEvent, venueId: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '20px', background: '#1f2937', color: 'white', border: '1px solid #374151', borderRadius: '5px', boxSizing: 'border-box' }}>
                <option value="">-- Choose Target Location Slot --</option>
                {venues.map(v => <option key={v._id} value={v._id}>{v.name} (Capacity: {v.capacity})</option>)}
              </select>
              <button type="submit" style={{ width: '100%', padding: '12px', background: '#ff4a5a', border: 'none', color: 'white', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>Publish Active Event</button>
            </form>

            <div style={{ background: '#111827', padding: '25px', borderRadius: '8px', border: '1px solid #1f2937' }}>
              <h4 style={{ margin: '0 0 15px 0', color: '#10b981' }}>📊 Real-time Aggregation Yield Metrics</h4>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: '#1f2937', color: '#9ca3af' }}><th style={{ padding: '12px' }}>Event Route Name</th><th style={{ padding: '12px' }}>Total Sales</th><th style={{ padding: '12px' }}>Gross Revenue</th></tr>
                </thead>
                <tbody>
                  {metrics.map(m => (
                    <tr key={m._id} style={{ borderBottom: '1px solid #1f2937' }}>
                      <td style={{ padding: '12px' }}>{m.title}</td>
                      <td style={{ padding: '12px', color: '#10b981', fontWeight: 'bold' }}>{m.totalTicketsSold} tickets</td>
                      <td style={{ padding: '12px', color: '#10b981', fontWeight: 'bold' }}>${m.grossRevenue} USD</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        </section>
      )}
    </div>
  );
}

export default App;