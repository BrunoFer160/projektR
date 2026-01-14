import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

export default function Home() {
  const [rooms, setRooms] = useState([]);
  const [roomName, setRoomName] = useState("");
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    // 1️⃣ Provjeri je li user loginan
    fetch("http://localhost:8000/auth/me/", {
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) {
          // nije loginan → login page
          navigate("/login");
          throw new Error("Not authenticated");
        }
        return res.json();
      })
      .then(() => {
        // 2️⃣ Ako je loginan → učitaj njegove sobe
        return fetch("http://localhost:8000/rooms/", {
          credentials: "include",
        });
      })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setRooms(
            data.map((room) => ({
              id: room.id,
              name: room.name,
            }))
          );
        }
      })
      .catch((err) => {
        console.error("Auth / fetch error:", err);
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleAddRoom = async () => {
    if (!roomName.trim()) {
      alert("Naziv sobe je obavezan");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:8000/room/create/",
        {
          method: "POST",
          credentials: "include", // 🔑 JAKO VAŽNO
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: roomName,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Greška pri dodavanju sobe");
        return;
      }

      // dodaj novu sobu u listu
      setRooms((prev) => [
        ...prev,
        {
          id: data.room.id,
          name: data.room.name,
        },
      ]);

      setRoomName("");
    } catch (err) {
      console.error("Greška:", err);
      alert("Backend nije dostupan");
    }
  };

  if (loading) {
    return <p style={{ padding: 20 }}>Loading...</p>;
  }

  return (
    <div className="home-container">
      <h2>🏠 My Rooms</h2>

      {/* ADD NEW ROOM */}
      <div className="room-form">
        <h3>➕ Add new room</h3>

        <label>Room name</label>
        <input
          type="text"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          placeholder="npr. soba_istok"
        />

        <button onClick={handleAddRoom}>Add room</button>
      </div>

      {/* LISTA SOBA */}
      <div className="rooms-grid">
        {rooms.length === 0 && (
          <p style={{ opacity: 0.7 }}>Nema soba još.</p>
        )}

        {rooms.map((room) => (
          <div
            key={room.id}
            className="room-card clickable"
            onClick={() => navigate(`/room/${room.name}`)}
          >
            <div className="room-header">
              <h3>{room.name}</h3>
            </div>

            <p className="room-footer">No data yet</p>
          </div>
        ))}
      </div>
    </div>
  );
}
