import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axios';
import './Signup.css';

export default function Signup() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const navigate = useNavigate();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setMessage('❌ Passwords do not match');
      return;
    }
    
    setLoading(true);
    setMessage('');

    try {
      const response = await axios.post('/auth/register', {
        username: formData.username,
        email: formData.email,
        password: formData.password
      });

      if (response.status === 201) {
        setMessage('✅ Signup successful! Redirecting to login...');
        setTimeout(() => navigate('/login'), 1500);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.msg || 'Server error. Please try again.';
      setMessage(`❌ ${errorMessage}`);
      console.error('Signup Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <div className="circle circle-1"></div>
      <div className="circle circle-2"></div>

      <div className="left-section">
        <h1 className="headline">Register Now...</h1>
        <p className="tagline">Store. Share. Organize.</p>
      </div>

      <div className="right-section">
        <div className="signup-card">
          <h2>Signup</h2>
          <p className="subtitle">Just some details to get you in!</p>

          <form onSubmit={handleSubmit}>
            <input type="text" name="username" placeholder="Username" onChange={handleChange} required />
            <input type="email" name="email" placeholder="Email Address" onChange={handleChange} required />
            <input type="password" name="password" placeholder="Password" onChange={handleChange} required />
            <input type="password" name="confirmPassword" placeholder="Confirm Password" onChange={handleChange} required />

            <button type="submit" disabled={loading}>
              {loading ? 'Creating Account...' : 'Signup'}
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <div className="footer-links">
            <p>Already Registered? <a href="/login">Login</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}
