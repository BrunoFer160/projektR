// src/api/auth.js

const BASE_URL = "http://127.0.0.1:8000"; // promijeni na IP ako je Expo/mobile

export async function login(email, password) {
  // Ako backend koristi username, a ti imaš email input:
  // najbrže rješenje: šalji email kao username
  const res = await fetch(`${BASE_URL}/api/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: email, password }),
  });

  if (!res.ok) {
    throw new Error("Login failed");
  }
  return await res.json(); // { access, refresh }
}

export async function signup(formData) {
  // backend register očekuje username + password (+ email opcionalno)
  // ti imaš first_name/last_name/email/password -> napravi username iz emaila (ili sl.)
  const payload = {
    username: formData.email,      // najbrže: username = email
    email: formData.email,
    password: formData.password,
    first_name: formData.first_name,
    last_name: formData.last_name,
  };

  const res = await fetch(`${BASE_URL}/api/auth/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Signup failed");
  }

  return await res.json();
}

export async function me() {
  const access = localStorage.getItem("access");
  const res = await fetch(`${BASE_URL}/api/auth/me/`, {
    headers: { Authorization: `Bearer ${access}` },
  });

  if (!res.ok) throw new Error("Not authorized");
  return await res.json();
}
