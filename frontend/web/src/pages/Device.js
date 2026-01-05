import React, { useState } from "react";
import { useParams } from "react-router-dom";
import "./Device.css";

export default function Device() {
  const { deviceId } = useParams();

  const [sensors, setSensors] = useState({
    zid_unutra: "",
    zid_vani: "",
    radijator: "",
    zrak_u_sobi: "",
    zrak_vani: "",
  });

  const [msg, setMsg] = useState("");

  // promjena inputa
  const changeSensorId = (name, value) => {
    setSensors((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // spremi senzore
  const saveSensors = () => {
    setMsg("");

    fetch(`http://127.0.0.1:8000/device/${deviceId}/sensors/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(sensors),
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(() => {
        setMsg("✅ Sensors saved successfully");
      })
      .catch(() => {
        setMsg("❌ Error saving sensors");
      });
  };

  return (
    <div className="device-page">
      <h2>🔌 Device #{deviceId}</h2>

      <p className="muted">
        Upiši sensor ID za svaki senzor. Prazno polje znači da se senzor ne koristi.
      </p>

      <div className="sensor-box">
        <h3>🌡️ Sensors</h3>

        {Object.entries(sensors).map(([key, value]) => (
          <div key={key} className="sensor-row">
            <label>{key.replaceAll("_", " ")}</label>
            <input
              type="text"
              placeholder="Sensor ID (npr. 28-00000abc)"
              value={value}
              onChange={(e) => changeSensorId(key, e.target.value)}
            />
          </div>
        ))}

        <button className="save-btn" onClick={saveSensors}>
          💾 Save sensors
        </button>

        {msg && <p className="status-msg">{msg}</p>}
      </div>

      {/* DEBUG */}
      <pre className="debug">
        {JSON.stringify(sensors, null, 2)}
      </pre>
    </div>
  );
}
