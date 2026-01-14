import { BrowserRouter as Router, Routes, Route, Link, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Home from "./pages/Home";
import RoomDetail from "./pages/RoomDetail";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import SignUp from "./pages/Signup";
import Login from "./pages/Login";
import Device from "./pages/Device";
import { logout } from "./api/auth";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🔐 CENTRALNA AUTH PROVJERA
  useEffect(() => {
    fetch("http://localhost:8000/auth/me/", {
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await logout();
    setUser(null);
  };

  if (loading) {
    return <p style={{ padding: 20 }}>Loading...</p>;
  }

  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <h1>🌡️ Smart Monitor</h1>

          <ul className="nav-links">
            <li><Link to="/">Home</Link></li>
            {user && (
              <>
                <li><Link to="/profile">Profile</Link></li>
                <li><Link to="/settings">Settings</Link></li>
              </>
            )}
          </ul>

          <div className="nav-auth">
            {user ? (
              <div className="user-info">
                <span>👤 {user.first_name || user.username}</span>
                <button onClick={handleLogout}>Logout</button>
              </div>
            ) : (
              <div>
                <Link to="/login">Login</Link> |{" "}
                <Link to="/signup">Sign up</Link>
              </div>
            )}
          </div>
        </nav>

        <div className="content">
          <Routes>
            {/* 🔐 PROTECTED ROUTES */}
            <Route
              path="/"
              element={user ? <Home user={user} /> : <Navigate to="/login" />}
            />
            <Route
              path="/room/:name"
              element={user ? <RoomDetail /> : <Navigate to="/login" />}
            />
            <Route
              path="/profile"
              element={user ? <Profile /> : <Navigate to="/login" />}
            />
            <Route
              path="/settings"
              element={user ? <Settings /> : <Navigate to="/login" />}
            />
            <Route
              path="/device/:deviceId"
              element={user ? <Device /> : <Navigate to="/login" />}
            />

            {/* PUBLIC */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
