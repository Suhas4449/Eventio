import React, { useEffect, useState } from "react";
import "./EventDetails.css";

function EventDetails({ eventDetails, onUpdate, saving = false }) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(eventDetails);

  useEffect(() => {
    setForm(eventDetails);
  }, [eventDetails]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    await onUpdate(form);
    setIsEditing(false);
  };

  return (
    <div className="event-card">
      <div className="event-card__header">
        <div>
          <p className="eyebrow">Event Details</p>
          <h2>{eventDetails.name}</h2>
        </div>
        <button className="ghost" onClick={() => setIsEditing((prev) => !prev)}>
          {isEditing ? "Close" : "Edit"}
        </button>
      </div>

      <div className="event-grid">
        <div className="chip">
          <span>Date</span>
          {isEditing ? (
            <input
              type="date"
              value={form.date}
              onChange={(e) => handleChange("date", e.target.value)}
            />
          ) : (
            <strong>{new Date(eventDetails.date).toLocaleDateString()}</strong>
          )}
        </div>
        <div className="chip">
          <span>Time</span>
          {isEditing ? (
            <input
              type="time"
              value={form.time}
              onChange={(e) => handleChange("time", e.target.value)}
            />
          ) : (
            <strong>{eventDetails.time}</strong>
          )}
        </div>
        <div className="chip">
          <span>Venue</span>
          {isEditing ? (
            <input
              type="text"
              value={form.venue}
              onChange={(e) => handleChange("venue", e.target.value)}
            />
          ) : (
            <strong>{eventDetails.venue}</strong>
          )}
        </div>
      </div>

      {isEditing && (
        <div className="edit-block">
          <label>
            Event name
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
            />
          </label>
          <div className="actions">
            <button
              className="ghost"
              onClick={() => setForm(eventDetails)}
              disabled={saving}
            >
              Reset
            </button>
            <button className="primary" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventDetails;
