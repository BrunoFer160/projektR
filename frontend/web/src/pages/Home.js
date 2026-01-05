import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

export default function Home() {
  const [rooms, setRooms] = useState([]);
  const [roomName, setRoomName] = useState("");

  const navigate = useNavigate();

  // 🔹 učitaj sve sobe iz baze
  useEffect(() => {
    fetch("http://127.0.0.1:8000/rooms/")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setRooms(
            data.map((room) => ({
              id: room.id,
              name: room.name,
              key: room.name,
            }))
          );
        }
      })
      .catch((err) => console.error("Greška:", err));
  }, []);

  const handleAddRoom = async () => {
    if (!roomName.trim()) {
      alert("Naziv sobe je obavezan");
      return;
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/room/create/",
        {
          method: "POST",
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
          key: data.room.name,
        },
      ]);

      setRoomName("");
    } catch (err) {
      console.error("Greška:", err);
      alert("Backend nije dostupan");
    }
  };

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
