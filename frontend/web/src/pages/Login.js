import React, { useState } from "react";
import "./Login.css";
import { login } from "../api/auth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    try {
      const data = await login(email, password);
      localStorage.setItem("access", data.access);
      localStorage.setItem("refresh", data.refresh);
      // redirect na dashboard/profil
      window.location.href = "/profile";
    } catch {
      setErr("Wrong email or password.");
    }
  };

  return (
    <div className="login-container">
      <h2>Login</h2>
      {err && <p style={{ color: "#fca5a5", marginBottom: 12 }}>{err}</p>}

      <form className="login-form" onSubmit={handleSubmit}>
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />

        <label>Password</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />

        <button type="submit">Login</button>
      </form>

      <p className="login-link">
        No account? <a href="/signup">Sign up</a>
      </p>
    </div>
  );
}
