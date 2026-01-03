import React, { useState } from "react";
import "./Signup.css";
import { signup } from "../api/auth.js";

export default function SignUp() {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const handleChange = (e) => {
    setError("");
    setOk("");
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");

    try {
      await signup(formData);
      setOk("Account created! You can login now.");
      // opcionalno: redirect na login
      // window.location.href = "/login";
    } catch (err) {
      setError(err.message || "Signup failed");
    }
  };

  return (
    <div className="signup-container">
      <h2>Sign Up</h2>

      {error && <p style={{ color: "#fca5a5", marginBottom: 12 }}>{error}</p>}
      {ok && <p style={{ color: "#86efac", marginBottom: 12 }}>{ok}</p>}

      <form className="signup-form" onSubmit={handleSubmit}>
        <label>First Name</label>
        <input
          type="text"
          name="first_name"
          value={formData.first_name}
          onChange={handleChange}
          required
        />

        <label>Last Name</label>
        <input
          type="text"
          name="last_name"
          value={formData.last_name}
          onChange={handleChange}
          required
        />

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <button type="submit">Create Account</button>
      </form>

      <p className="signup-link">
        Already have an account? <a href="/login">Login</a>
      </p>
    </div>
  );
}
