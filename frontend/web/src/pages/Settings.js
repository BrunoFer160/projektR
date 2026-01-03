import React, { useState, useEffect } from "react";
import "./Settings.css";

export default function Settings() {
  // 🔹 Učitavanje postavki iz localStorage-a
  const [tempUnit, setTempUnit] = useState(localStorage.getItem("tempUnit") || "Celsius");
  const [displayMode, setDisplayMode] = useState(localStorage.getItem("displayMode") || "Auto");
  const [language, setLanguage] = useState(localStorage.getItem("language") || "hr");
  const [productCode, setProductCode] = useState("");
  const [contactMsg, setContactMsg] = useState("");

  // 🔹 Spremanje postavki u localStorage
  useEffect(() => {
    localStorage.setItem("tempUnit", tempUnit);
  }, [tempUnit]);

  useEffect(() => {
    localStorage.setItem("displayMode", displayMode);
  }, [displayMode]);

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  // 🔹 Promjena teme prikaza
  useEffect(() => {
    if (displayMode === "Dark") {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  }, [displayMode]);

  return (
    <div className="settings-container">
      <h2>⚙️ Postavke</h2>

      {/* Temperature Unit */}
      <section className="settings-section">
        <h3>🌡️ Temperature Unit</h3>
        <select
          className="settings-select"
          value={tempUnit}
          onChange={(e) => setTempUnit(e.target.value)}
        >
          <option value="Celsius">Celsius (°C)</option>
          <option value="Fahrenheit">Fahrenheit (°F)</option>
        </select>
        <p>Trenutno: {tempUnit}</p>
      </section>

      {/* Screen Display */}
      <section className="settings-section">
        <h3>💡 Screen Display</h3>
        <select
          className="settings-select"
          value={displayMode}
          onChange={(e) => setDisplayMode(e.target.value)}
        >
          <option value="Auto">Auto (default light)</option>
          <option value="Light">Light</option>
          <option value="Dark">Dark</option>
        </select>
        <p>Trenutni način: {displayMode}</p>
      </section>

      {/* Language */}
      <section className="settings-section">
        <h3>🌐 Language</h3>
        <select
          className="settings-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="hr">Hrvatski</option>
          <option value="en">English</option>
          <option value="it">Italiano</option>
        </select>
        <p>Trenutni jezik: {language.toUpperCase()}</p>
      </section>

      {/* Contact */}
      <section className="settings-section">
        <h3>📩 Contact Us</h3>
        <textarea
          className="settings-textarea"
          placeholder="Upišite svoju poruku..."
          value={contactMsg}
          onChange={(e) => setContactMsg(e.target.value)}
          rows={3}
        />
        <button
          className="settings-button"
          onClick={() => {
            alert("Poruka poslana!");
            setContactMsg("");
          }}
        >
          Pošalji
        </button>
      </section>

      {/* Product Registration */}
      <section className="settings-section">
        <h3>🧾 Product Registration</h3>
        <input
          type="text"
          className="settings-input"
          placeholder="Unesite serijski broj proizvoda..."
          value={productCode}
          onChange={(e) => setProductCode(e.target.value)}
        />
        <button
          className="settings-button"
          onClick={() => {
            alert(`Proizvod ${productCode} registriran!`);
            setProductCode("");
          }}
        >
          Registriraj
        </button>
      </section>

      {/* About */}
      <section className="settings-section">
        <h3>ℹ️ About</h3>
        <p>
          <strong>Smart Monitor v1.0</strong><br />
          Sustav za praćenje temperature i vlažnosti u više prostorija.
          <br />
        </p>
      </section>

      {/* FAQs */}
      <section className="settings-section">
        <h3>❓ FAQs</h3>
        <details>
          <summary>Kako spojiti senzor?</summary>
          <p>Senzor DS18B20 spaja se na GPIO4 (data), 3.3V i GND s 4.7kΩ otpornikom.</p>
        </details>
        <details>
          <summary>Kako promijeniti mjernu jedinicu?</summary>
          <p>U postavkama promijenite Temperature Unit između °C i °F.</p>
        </details>
        <details>
          <summary>Gdje se spremaju podaci?</summary>
          <p>CSV datoteka se nalazi u <code>/data</code> folderu na Raspberry Pi uređaju.</p>
        </details>
      </section>
    </div>
  );
}
