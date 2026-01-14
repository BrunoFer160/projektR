// src/api/auth.js

const BASE_URL = "http://localhost:8000"; // promijeni na IP ako je Expo/mobile

function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop().split(";").shift();
  }
  return "";
}

async function ensureCsrfCookie() {
  await fetch(`${BASE_URL}/auth/csrf/`, {
    credentials: "include",
  });
}

export async function login(email, password) {
  await ensureCsrfCookie();
  const csrfToken = getCookie("csrftoken");
  const res = await fetch(`${BASE_URL}/auth/login/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken,
    },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    throw new Error("Login failed");
  }
  return await res.json();
}

export async function signup(formData) {
  const payload = {
    email: formData.email,
    password: formData.password,
    first_name: formData.first_name,
    last_name: formData.last_name,
  };

  await ensureCsrfCookie();
  const csrfToken = getCookie("csrftoken");
  const res = await fetch(`${BASE_URL}/auth/register/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Signup failed");
  }

  return await res.json();
}

export async function me() {
  const res = await fetch(`${BASE_URL}/auth/me/`, {
    credentials: "include",
  });

  if (!res.ok) throw new Error("Not authorized");
  return await res.json();
}

export async function logout() {
  await ensureCsrfCookie();
  const csrfToken = getCookie("csrftoken");
  const res = await fetch(`${BASE_URL}/auth/logout/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "X-CSRFToken": csrfToken,
    },
  });

  if (!res.ok) throw new Error("Logout failed");
  return await res.json();
}

export async function fetchProfile() {
  const res = await fetch(`${BASE_URL}/profile/`, {
    credentials: "include",
  });

  if (!res.ok) throw new Error("Profile fetch failed");
  return await res.json();
}

export async function updateProfile(payload) {
  await ensureCsrfCookie();
  const csrfToken = getCookie("csrftoken");
  const res = await fetch(`${BASE_URL}/profile/`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error("Profile update failed");
  return await res.json();
}
