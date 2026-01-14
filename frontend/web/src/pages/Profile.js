import React, { useEffect, useState } from "react";
import "./Profile.css";
import { fetchProfile, updateProfile } from "../api/auth";

export default function Profile() {
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    birthDate: "",
    address: "",
    city: "",
    country: "",
    bio: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const formatBirthDate = (isoDate) => {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const [year, month, day] = parts;
    if (!year || !month || !day) return isoDate;
    return `${day}/${month}/${year}`;
  };

  const normalizeBirthDate = (value) => {
    if (!value) return "";
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);
    if (!match) return null;
    const day = match[1].padStart(2, "0");
    const month = match[2].padStart(2, "0");
    const year = match[3];
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    fetchProfile()
      .then((data) => {
        setProfile((prev) => ({
          ...prev,
          firstName: data.first_name || "",
          lastName: data.last_name || "",
          email: data.email || "",
          phone: data.phone || "",
          birthDate: formatBirthDate(data.birth_date || ""),
          address: data.address || "",
          city: data.city || "",
          country: data.country || "",
          bio: data.bio || "",
        }));
      })
      .catch(() => setMessage("Failed to load profile."))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const normalizedBirthDate = normalizeBirthDate(profile.birthDate);
    if (normalizedBirthDate === null) {
      setMessage("Use date format DD/MM/YYYY.");
      setSaving(false);
      return;
    }

    updateProfile({
      first_name: profile.firstName,
      last_name: profile.lastName,
      email: profile.email,
      phone: profile.phone,
      birth_date: normalizedBirthDate,
      address: profile.address,
      city: profile.city,
      country: profile.country,
      bio: profile.bio,
    })
      .then(() => setMessage("Profile updated."))
      .catch(() => setMessage("Failed to save profile."))
      .finally(() => setSaving(false));
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">SM</div>
        <div>
          <h2>Profile</h2>
          <p className="profile-subtitle">Manage your personal details.</p>
        </div>
      </div>

      <form className="profile-form" onSubmit={handleSave}>
        {message && <p className="profile-message">{message}</p>}
        <div className="profile-grid">
          <div className="profile-field">
            <label>First name</label>
            <input
              name="firstName"
              value={profile.firstName}
              onChange={handleChange}
              placeholder="First name"
              disabled={loading || saving}
            />
          </div>

          <div className="profile-field">
            <label>Last name</label>
            <input
              name="lastName"
              value={profile.lastName}
              onChange={handleChange}
              placeholder="Last name"
              disabled={loading || saving}
            />
          </div>

          <div className="profile-field">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleChange}
              placeholder="name@example.com"
              disabled={loading || saving}
            />
          </div>

          <div className="profile-field">
            <label>Phone</label>
            <input
              name="phone"
              value={profile.phone}
              onChange={handleChange}
              placeholder="+1 555 000 000"
              disabled={loading || saving}
            />
          </div>

          <div className="profile-field">
            <label>Date of birth</label>
            <input
              type="text"
              name="birthDate"
              value={profile.birthDate}
              onChange={handleChange}
              placeholder="DD/MM/YYYY"
              disabled={loading || saving}
            />
          </div>

          <div className="profile-field">
            <label>City</label>
            <input
              name="city"
              value={profile.city}
              onChange={handleChange}
              placeholder="City"
              disabled={loading || saving}
            />
          </div>

          <div className="profile-field profile-field-full">
            <label>Address</label>
            <input
              name="address"
              value={profile.address}
              onChange={handleChange}
              placeholder="Street address"
              disabled={loading || saving}
            />
          </div>

          <div className="profile-field">
            <label>Country</label>
            <input
              name="country"
              value={profile.country}
              onChange={handleChange}
              placeholder="Country"
              disabled={loading || saving}
            />
          </div>

          <div className="profile-field profile-field-full">
            <label>About</label>
            <textarea
              name="bio"
              value={profile.bio}
              onChange={handleChange}
              placeholder="Short bio or notes"
              rows={4}
              disabled={loading || saving}
            />
          </div>
        </div>

        <div className="profile-actions">
          <button type="submit" className="save-button" disabled={saving || loading}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
