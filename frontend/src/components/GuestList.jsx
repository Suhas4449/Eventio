import React, { useState } from "react";
import "./GuestList.css";

function GuestList({ guests, onAddGuest, saving = false }) {
  const [guestInput, setGuestInput] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!guestInput.trim()) return;
    await onAddGuest(guestInput);
    setGuestInput("");
  };

  return (
    <div className="guest-card">
      <div className="guest-header">
        <div>
          <p className="eyebrow">Guests</p>
          <h2>Guest Management</h2>
        </div>
        <span className="badge">{guests.length} confirmed</span>
      </div>

      <form className="guest-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Add guest name"
          value={guestInput}
          onChange={(e) => setGuestInput(e.target.value)}
        />
        <button className="primary" type="submit" disabled={saving}>
          {saving ? "Adding..." : "Add Guest"}
        </button>
      </form>

      <ul className="guest-list">
        {guests.map((guest, index) => (
          <li key={`${guest}-${index}`}>{guest}</li>
        ))}
      </ul>
    </div>
  );
}

export default GuestList;
