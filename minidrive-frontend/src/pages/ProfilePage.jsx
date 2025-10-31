/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import "../styles/DashboardLayout.css";

const ProfilePage = () => {
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast({ message });
    setTimeout(() => setToast(null), 2500);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      // your original logic goes here, kept unchanged as not provided with modifications
      showToast("Profile saved");
    } catch (err) {
      showToast("Failed to save profile");
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">
        <DashboardHeader />

        <section className="shared-wrap">
          <h1 className="page-title">Profile</h1>

          <form className="profile-form" onSubmit={handleSave}>
            <div className="form-row">
              <label>Name</label>
              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-row">
              <label>Avatar URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn">Save</button>
            </div>
          </form>
        </section>

        {toast && (
          <div className="toast">
            <span>{toast.message}</span>
            <button className="toast-close" onClick={() => setToast(null)}>✕</button>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProfilePage;
