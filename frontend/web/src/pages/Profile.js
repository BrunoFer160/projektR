import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // ✅ dodano
import "./Profile.css";

export default function Profile() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate(); // ✅ inicijalizacija

  const handleLogin = (e) => {
    e.preventDefault();

    if (email === "" || password === "") {
      alert("Molimo unesite email i lozinku.");
      return;
    }

    // Ovdje kasnije ide backend poziv prema API-ju
    alert(`Prijava uspješna!\nEmail: ${email}`);
    setEmail("");
    setPassword("");
  };

  return (
    <div className="profile-container">
      <h2>👤 User Login</h2>

      <form className="profile-form" onSubmit={handleLogin}>
        <label>Email:</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Unesite email..."
          required
        />

        <label>Password:</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Unesite lozinku..."
          required
        />

        <button type="submit" className="login-button">
          Log In
        </button>
      </form>

      <div className="signup-section">
        <p>If you are not registered,</p>
        <button
          className="signup-button"
          onClick={() => navigate("/signup")} // ✅ sad radi
          style={{
            backgroundColor: "#0ea5e9",
            color: "white",
            border: "none",
            padding: "8px 16px",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Sign Up
        </button>
      </div>
    </div>
  );
}
