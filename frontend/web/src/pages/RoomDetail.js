import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./RoomDetail.css";

/* =====================
   HELPERS
===================== */

const subtractDays = (days, fromDate) => {
  const d = new Date(fromDate);
  d.setDate(d.getDate() - days);
  return d;
};

// MOCK mjerenja za DEVICE (frontend only)
const mockDeviceMeasurements = (deviceId, days) => {
  const points = days * 24;
  const now = Date.now();

  return Array.from({ length: points }).map((_, i) => ({
    timestamp: new Date(
      now - (points - i) * 3600_000
    ).toLocaleString(),
    temperature:
      20 +
      Math.sin(i / 5) * 2 +
      (deviceId % 3) +
      Math.random(),
    parsedDate: new Date(now - (points - i) * 3600_000),
  }));
};

/* =====================
   COMPONENT
===================== */

export default function RoomDetail() {
  const { name } = useParams();
  const navigate = useNavigate();

  /* ROOM DATA */
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [range, setRange] = useState("1d");
  const [stats, setStats] = useState({ avg: 0, min: 0, max: 0 });

  /* DEVICES */
  const [devices, setDevices] = useState([]);
  const [deviceName, setDeviceName] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [deviceMsg, setDeviceMsg] = useState("");

  /* DEVICE GRAPH SELECTION */
  const [selectedDevice, setSelectedDevice] = useState(null);

  const rangeOptions = {
    "1d": 1,
    "3d": 3,
    "7d": 7,
    "1m": 30,
    "1y": 365,
  };

  /* =====================
     FETCH ROOM DATA
  ===================== */
  useEffect(() => {
    fetch(`http://127.0.0.1:8000/room/${name}/`)
      .then((res) => res.json())
      .then((json) => {
        const parsed = json
          .map((item) => {
            const d = new Date(item.vrijeme || item.timestamp);
            const temp = Number(item.zrak_u_sobi || item.temperature);
            if (isNaN(d) || isNaN(temp)) return null;
            return {
              temperature: temp,
              parsedDate: d,
              timestamp: item.vrijeme || item.timestamp,
            };
          })
          .filter(Boolean)
          .sort((a, b) => a.parsedDate - b.parsedDate);

        setData(parsed);
      });
  }, [name]);

  /* =====================
     FETCH DEVICES
  ===================== */
  const loadDevices = () => {
    fetch(`http://127.0.0.1:8000/room/${name}/devices/`)
      .then((res) => res.json())
      .then((json) => setDevices(json));
  };

  useEffect(() => {
    loadDevices();
  }, [name]);

  /* =====================
     ADD DEVICE
  ===================== */
  const addDevice = () => {
    setDeviceMsg("");

    if (!deviceName || !deviceId) {
      setDeviceMsg("❌ Name and Device ID are required");
      return;
    }

    fetch(`http://127.0.0.1:8000/room/${name}/devices/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: deviceName,
        device_id: deviceId,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(() => {
        setDeviceName("");
        setDeviceId("");
        setDeviceMsg("✅ Device added");
        loadDevices();
      })
      .catch(() => setDeviceMsg("❌ Error adding device"));
  };

  /* =====================
     FILTER + GRAPH LOGIC
  ===================== */
  useEffect(() => {
    const days = rangeOptions[range];

    // DEVICE GRAPH
    if (selectedDevice) {
      const mock = mockDeviceMeasurements(selectedDevice.id, days);
      setFiltered(mock);

      const temps = mock.map((x) => x.temperature);
      setStats({
        avg: temps.reduce((a, b) => a + b, 0) / temps.length,
        min: Math.min(...temps),
        max: Math.max(...temps),
      });
      return;
    }

    // ROOM GRAPH
    if (!data.length) return;

    const lastDate = data[data.length - 1].parsedDate;
    const cutoff = subtractDays(days, lastDate);

    const f = data.filter(
      (d) => d.parsedDate >= cutoff && d.parsedDate <= lastDate
    );

    setFiltered(f);

    const temps = f.map((x) => x.temperature);
    setStats({
      avg: temps.reduce((a, b) => a + b, 0) / temps.length,
      min: Math.min(...temps),
      max: Math.max(...temps),
    });
  }, [range, data, selectedDevice]);

  /* =====================
     RENDER
  ===================== */
  return (
    <div className="room-detail">
      <h2>📊 {name.replace("_", " ").toUpperCase()}</h2>

      {/* DEVICE LIST (CLICK → DEVICE PAGE) */}
      <div className="devices-box">
        <h3>📟 Devices</h3>

        {devices.map((d) => (
          <div
            key={d.id}
            className="device-row clickable"
            onClick={() => navigate(`/device/${d.id}`)}
          >
            <strong>{d.name}</strong>
            <span>ID: {d.device_id}</span>
          </div>
        ))}

        {/* ADD DEVICE */}
        <div className="add-device">
          <h4>➕ Add new device</h4>
          <input
            placeholder="Device name"
            value={deviceName}
            onChange={(e) => setDeviceName(e.target.value)}
          />
          <input
            placeholder="Device ID"
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
          />
          <button onClick={addDevice}>Add device</button>
          {deviceMsg && <p className="muted">{deviceMsg}</p>}
        </div>
      </div>

      {/* DEVICE GRAPH SELECT BAR */}
      <div className="device-bar">
        {devices.map((d) => (
          <button
            key={d.id}
            className={`device-chip ${
              selectedDevice?.id === d.id ? "active" : ""
            }`}
            onClick={() =>
              setSelectedDevice(
                selectedDevice?.id === d.id ? null : d
              )
            }
          >
            {d.name}
          </button>
        ))}
      </div>

      {/* RANGE BUTTONS */}
      <div className="range-buttons">
        {Object.keys(rangeOptions).map((key) => (
          <button
            key={key}
            onClick={() => setRange(key)}
            className={range === key ? "active" : ""}
          >
            {key}
          </button>
        ))}
      </div>

      {/* GRAPH (ROOM OR DEVICE) */}
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={filtered}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="timestamp" tick={{ fontSize: 10 }} />
          <YAxis />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="temperature"
            stroke="#22c55e"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* STATS */}
      <div className="stats-box">
        <div>
          <p>Lowest</p>
          <strong className="low">{stats.min.toFixed(1)}°C</strong>
        </div>
        <div>
          <p>Average</p>
          <strong className="avg">{stats.avg.toFixed(1)}°C</strong>
        </div>
        <div>
          <p>Highest</p>
          <strong className="high">{stats.max.toFixed(1)}°C</strong>
        </div>
      </div>
    </div>
  );
}
