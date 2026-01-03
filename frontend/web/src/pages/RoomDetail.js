import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

const subtractDays = (days, fromDate) => {
    const d = new Date(fromDate);
    d.setDate(d.getDate() - days);
    return d;
};

export default function RoomDetail() {
    const { name } = useParams();
    const [data, setData] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [range, setRange] = useState("1d");
    const [stats, setStats] = useState({ avg: 0, min: 0, max: 0 });

    const rangeOptions = {
        "1d": 1,
        "3d": 3,
        "7d": 7,
        "1m": 30,
        "1y": 365,
    };

    // dohvat iz Django API-ja
    useEffect(() => {
        fetch(`http://127.0.0.1:8000/room/${name}/`)
            .then((res) => res.json())
            .then((json) => {
                // univerzalni parser datuma
                const parseTimestamp = (ts) => {
                    if (!ts) return null;
                    // pokušaj ISO formata
                    let d = new Date(ts);
                    if (!isNaN(d)) return d;

                    // pokušaj formata "DD/MM/YYYY HH:MM"
                    const m = ts.match(
                        /(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})\s+(\d{1,2}):(\d{2})/
                    );
                    if (m) {
                        const [_, day, month, year, hour, minute] = m.map(Number);
                        return new Date(year, month - 1, day, hour, minute);
                    }
                    return null;
                };

                // parsiraj sve zapise
                const parsed = json
                    .map((item) => {
                        const d = parseTimestamp(item.vrijeme || item.timestamp);
                        const temp = Number(item.zrak_u_sobi || item.temperature);
                        if (!d || isNaN(temp)) return null;
                        return {
                            ...item,
                            temperature: temp,
                            parsedDate: d,
                            timestamp: item.vrijeme || item.timestamp,
                        };
                    })
                    .filter((i) => i !== null)
                    .sort((a, b) => a.parsedDate - b.parsedDate);

                console.log("✅ Parsed sample:", parsed.slice(0, 5));
                setData(parsed);
            })
            .catch((err) => console.error("Greška u dohvaćanju:", err));
    }, [name]);

    // filtriranje po periodu
    useEffect(() => {
        if (!data.length) return;

        const days = rangeOptions[range];
        const lastDate = data[data.length - 1].parsedDate;
        const cutoff = subtractDays(days, lastDate);

        let f = data.filter(
            (d) => d.parsedDate >= cutoff && d.parsedDate <= lastDate
        );

        if (f.length === 0) f = data;

        setFiltered(f);

        const temps = f.map((x) => Number(x.temperature)).filter((t) => !isNaN(t));
        if (temps.length > 0) {
            const avg = temps.reduce((a, b) => a + b, 0) / temps.length;
            const max = Math.max(...temps);
            const min = Math.min(...temps);
            setStats({ avg, max, min });
        } else {
            setStats({ avg: 0, max: 0, min: 0 });
        }
    }, [range, data]);

    return (
        <div style={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
            <h2>📊 {name.replace("_", " ").toUpperCase()}</h2>

            {/* Gumbi za raspon */}
            <div style={{ marginBottom: "20px" }}>
                {Object.keys(rangeOptions).map((key) => (
                    <button
                        key={key}
                        onClick={() => setRange(key)}
                        style={{
                            margin: "4px",
                            padding: "6px 12px",
                            borderRadius: "6px",
                            border: "none",
                            cursor: "pointer",
                            backgroundColor: range === key ? "#22c55e" : "#1e293b",
                            color: "white",
                        }}
                    >
                        {key === "1d"
                            ? "1 Day"
                            : key === "3d"
                            ? "3 Days"
                            : key === "7d"
                            ? "7 Days"
                            : key === "1m"
                            ? "1 Month"
                            : "1 Year"}
                    </button>
                ))}
            </div>

            {/* 🔹 Graf */}
            {filtered.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={filtered}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                            dataKey="timestamp"
                            tick={{ fontSize: 10 }}
                            interval={Math.floor(filtered.length / 8)}
                        />
                        <YAxis domain={["auto", "auto"]} />
                        <Tooltip />
                        <Line
                            type="monotone"
                            dataKey="temperature"
                            stroke="#22c55e"
                            dot={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            ) : (
                <p style={{ color: "#94a3b8" }}>Nema mjerenja za odabrani raspon.</p>
            )}

            {/* 🔹 Statistika */}
            <div
                style={{
                    marginTop: "20px",
                    display: "flex",
                    justifyContent: "space-around",
                    backgroundColor: "#1e293b",
                    color: "white",
                    borderRadius: "8px",
                    padding: "10px 0",
                }}
            >
                <div>
                    <p style={{ margin: 0 }}>Lowest</p>
                    <strong style={{ color: "#60a5fa" }}>
                        {stats.min ? stats.min.toFixed(1) + "°C" : "-"}
                    </strong>
                </div>
                <div>
                    <p style={{ margin: 0 }}>Average</p>
                    <strong style={{ color: "#22c55e" }}>
                        {stats.avg ? stats.avg.toFixed(1) + "°C" : "-"}
                    </strong>
                </div>
                <div>
                    <p style={{ margin: 0 }}>Highest</p>
                    <strong style={{ color: "#f87171" }}>
                        {stats.max ? stats.max.toFixed(1) + "°C" : "-"}
                    </strong>
                </div>
            </div>
        </div>
    );
}
