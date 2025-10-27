import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../styles/Sidebar.css";

const Sidebar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in by looking for token
    const token = localStorage.getItem("token");
    if (token) {
      setIsLoggedIn(true);
      // Get user profile from localStorage if exists
      const profile = localStorage.getItem("userProfile");
      if (profile) {
        setUserProfile(JSON.parse(profile));
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userProfile");
    setIsLoggedIn(false);
    setUserProfile(null);
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="side-top">
        <div className="avatar">
          {userProfile ? (
            <div className="profile-info">
              <img 
                src={userProfile.avatar || "https://i.pravatar.cc/100?img=64"} 
                alt={userProfile.name} 
              />
              <span className="username">{userProfile.name}</span>
            </div>
          ) : (
            <img src="https://i.pravatar.cc/100?img=64" alt="user" />
          )}
        </div>

        {isLoggedIn && (
          <ul className="nav">
            <li className="nav-item">
              <NavLink to="/" activeclassname="active">Dashboard</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/shared" activeclassname="active">Shared files</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/favorites" activeclassname="active">Favorites</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/upload" activeclassname="active">Upload files</NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/profile" activeclassname="active">Profile</NavLink>
            </li>
          </ul>
        )}
      </div>

      <div className="side-bottom">
        {isLoggedIn ? (
          <button onClick={handleLogout} className="auth-btn logout-btn">Logout</button>
        ) : (
          <>
            <NavLink to="/login" className="auth-btn login-btn">Login</NavLink>
            <NavLink to="/signup" className="auth-btn signup-btn">Signup</NavLink>
          </>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
