import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

export default function Home() {
  const [rooms, setRooms] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    
    fetch("http://127.0.0.1:8000/room/soba_istok/")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const temps = data.map((d) => d.temperature);
          const avg = temps.reduce((a, b) => a + b, 0) / temps.length;
          const max = Math.max(...temps);
          const min = Math.min(...temps);

          setRooms([
            {
              name: "Soba Istok",
              key: "soba_istok",
              avgTemp: avg,
              maxTemp: max,
              minTemp: min,
              count: data.length,
            },
          ]);
        }
      })
      .catch((err) => console.error("Greška:", err));
  }, []);

  return (
    <div className="home-container">
      <h2>🏠 My Rooms</h2>

      <div className="rooms-grid">
        {rooms.map((room) => (
          <div
            key={room.key}
            className="room-card clickable"
            onClick={() => navigate(`/room/${room.key}`)}
          >
            <div className="room-header">
              <h3>{room.name}</h3>
              <span className="battery">🔋</span>
            </div>

            <div className="room-stats-centered">
              <div className="temp-block">
                <p className="temp-label">Lowest</p>
                <p className="temp-value low">{room.minTemp.toFixed(1)}°C</p>
              </div>

              <div className="temp-block">
                <p className="temp-label">Average</p>
                <p className="temp-value avg">{room.avgTemp.toFixed(1)}°C</p>
              </div>

              <div className="temp-block">
                <p className="temp-label">Highest</p>
                <p className="temp-value high">{room.maxTemp.toFixed(1)}°C</p>
              </div>
            </div>

            <p className="room-footer">{room.count} mjerenja</p>
          </div>
        ))}
      </div>
    </div>
  );
}