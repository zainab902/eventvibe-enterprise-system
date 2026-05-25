import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios'; // Import Axios

const AuthPage = () => {
  const { setToken } = useContext(AuthContext);
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'attendee' });
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);
    const endpoint = isLogin ? '/api/users/login' : '/api/users/register';
    
    try {
      // Axios call jo bilkul safe hy aur crash nahi hogi
      const response = await axios.post(`http://localhost:5000${endpoint}`, formData, {
        headers: { 'Content-Type': 'application/json' }
      });

      // Axios data ko automatic parse karta hy
      setToken(response.data.token);
    } catch (err) {
      // Agar backend error de ya network down ho
      const msg = err.response?.data?.message || err.message || 'Authentication operation failed.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#111827', padding: '30px', borderRadius: '10px', width: '400px', border: '1px solid #1f2937', color: 'white', fontFamily: 'sans-serif' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>{isLogin ? 'Login to EventVibe' : 'Create Actor Profile'}</h2>
      
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button type="button" onClick={() => setIsLogin(true)} style={{ background: isLogin ? '#ff4a5a' : '#374151', color: 'white', padding: '10px', flex: 1, border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Sign In</button>
        <button type="button" onClick={() => setIsLogin(false)} style={{ background: !isLogin ? '#ff4a5a' : '#374151', color: 'white', padding: '10px', flex: 1, border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Sign Up</button>
      </div>

      {errorMessage && <div style={{ color: '#ff4a5a', background: 'rgba(255,74,90,0.1)', padding: '10px', borderRadius: '5px', marginBottom: '15px', textAlign: 'center' }}>{errorMessage}</div>}
      
      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <div style={{ marginBottom: '15px' }}>
            <label style={{ fontSize: '14px' }}>Full Name</label>
            <input type="text" required onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '10px', background: '#1f2937', border: '1px solid #374151', borderRadius: '5px', color: 'white', boxSizing: 'border-box', marginTop: '5px' }} />
          </div>
        )}
        
        {!isLogin && (
          <div style={{ marginBottom: '15px' }}>
            <label style={{ fontSize: '14px' }}>Select System Actor Role</label>
            <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} style={{ width: '100%', padding: '10px', background: '#1f2937', border: '1px solid #374151', borderRadius: '5px', color: 'white', boxSizing: 'border-box', marginTop: '5px' }}>
              <option value="attendee">Attendee – Browse & book events</option>
              <option value="organizer">Organizer – Host & analyze events</option>
              <option value="vendor">Vendor – Rent exhibition booths</option>
              <option value="admin">System Admin – Platform control</option>
            </select>
          </div>
        )}

        <div style={{ marginBottom: '15px' }}>
          <label style={{ fontSize: '14px' }}>Email Address</label>
          <input type="email" required onChange={(e) => setFormData({...formData, email: e.target.value})} style={{ width: '100%', padding: '10px', background: '#1f2937', border: '1px solid #374151', borderRadius: '5px', color: 'white', boxSizing: 'border-box', marginTop: '5px' }} />
        </div>
        
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontSize: '14px' }}>Password</label>
          <input type="password" required onChange={(e) => setFormData({...formData, password: e.target.value})} style={{ width: '100%', padding: '10px', background: '#1f2937', border: '1px solid #374151', borderRadius: '5px', color: 'white', boxSizing: 'border-box', marginTop: '5px' }} />
        </div>
        
        <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', background: '#ff4a5a', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
          {loading ? 'Processing...' : isLogin ? 'Access Account' : 'Create Account'}
        </button>
      </form>
    </div>
  );
};

export default AuthPage;