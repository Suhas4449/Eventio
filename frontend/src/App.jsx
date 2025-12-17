import React, { useCallback, useEffect, useState } from "react";
import "./App.css";
import EventDetails from "./components/EventDetails";
import GuestList from "./components/GuestList";
import BudgetTracker from "./components/BudgetTracker";
import Login from "./components/Login";
import Signup from "./components/Signup";
import { api, buildDefaultEvent } from "./api/client";

const TOKEN_KEY = "eventio.token";
const USER_KEY = "eventio.user";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [authMode, setAuthMode] = useState("login");
  const [eventDetails, setEventDetails] = useState(null);
  const [taskInput, setTaskInput] = useState("");
  const [taskCost, setTaskCost] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isAuthed = Boolean(token);
  const budgetLimit = eventDetails?.budgetLimit ?? 3000;

  useEffect(() => {
    const pageTitle =
      isAuthed && eventDetails?.name
        ? `Eventio | ${eventDetails.name}`
        : `Eventio | ${authMode === "login" ? "Login" : "Sign up"}`;
    document.title = pageTitle;
  }, [eventDetails?.name, isAuthed, authMode]);

  const persistSession = (nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const clearSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setEventDetails(null);
  };

  const bootstrapEvent = useCallback(async (authToken) => {
    setLoading(true);
    setError("");
    try {
      const events = await api.listEvents(authToken);
      let event = events[0];
      if (!event) {
        event = await api.createEvent(authToken, buildDefaultEvent());
      }
      setEventDetails(event);
    } catch (err) {
      setError(err.message || "Failed to load your event.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      bootstrapEvent(token);
    }
  }, [token, bootstrapEvent]);

  const handleLogin = async (credentials) => {
    setLoading(true);
    setError("");
    try {
      const data = await api.login(credentials);
      persistSession(data.token, data.user);
      await bootstrapEvent(data.token);
    } catch (err) {
      setError(err.message || "Failed to login.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (payload) => {
    setLoading(true);
    setError("");
    try {
      const data = await api.signup(payload);
      persistSession(data.token, data.user);
      await bootstrapEvent(data.token);
    } catch (err) {
      setError(err.message || "Failed to sign up.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    setAuthMode("login");
  };

  const handleUpdateEvent = async (updated) => {
    if (!eventDetails || !token) return;
    setSaving(true);
    setError("");
    try {
      const fresh = await api.updateEvent(token, eventDetails._id, updated);
      setEventDetails(fresh);
    } catch (err) {
      setError(err.message || "Failed to update event.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddGuest = async (name) => {
    if (!eventDetails || !token) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    setError("");
    try {
      const updated = await api.addGuest(token, eventDetails._id, trimmed);
      setEventDetails(updated);
    } catch (err) {
      setError(err.message || "Failed to add guest.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddTask = async () => {
    if (!eventDetails || !token) return;
    const title = taskInput.trim();
    const costValue = Number(taskCost || 0);
    if (!title || Number.isNaN(costValue) || costValue < 0) return;
    setSaving(true);
    setError("");
    try {
      const updated = await api.addTask(token, eventDetails._id, {
        title,
        cost: costValue,
      });
      setEventDetails(updated);
      setTaskInput("");
      setTaskCost("");
    } catch (err) {
      setError(err.message || "Failed to add task.");
    } finally {
      setSaving(false);
    }
  };

  const toggleTask = async (index) => {
    if (!eventDetails || !token) return;
    setSaving(true);
    setError("");
    try {
      const updated = await api.toggleTask(
        token,
        eventDetails._id,
        index,
        !eventDetails.tasks[index].done
      );
      setEventDetails(updated);
    } catch (err) {
      setError(err.message || "Failed to update task.");
    } finally {
      setSaving(false);
    }
  };

  const removeTask = async (index) => {
    if (!eventDetails || !token) return;
    setSaving(true);
    setError("");
    try {
      const updated = await api.removeTask(token, eventDetails._id, index);
      setEventDetails(updated);
    } catch (err) {
      setError(err.message || "Failed to remove task.");
    } finally {
      setSaving(false);
    }
  };

  const guests = (eventDetails?.guests || []).map((guest) => guest.name);
  const tasks = eventDetails?.tasks || [];

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="brand-mark">EV</div>
        <div className="brand-text">
          <p className="eyebrow">Eventio</p>
          <h1>Client Dashboard</h1>
        </div>
        <div className="nav-actions">
          {!isAuthed ? (
            <div className="pill-actions">
              <button
                className={`ghost ${authMode === "login" ? "active" : ""}`}
                onClick={() => setAuthMode("login")}
              >
                Login
              </button>
              <button
                className={`ghost ${authMode === "signup" ? "active" : ""}`}
                onClick={() => setAuthMode("signup")}
              >
                Sign up
              </button>
            </div>
          ) : (
            <div className="pill-actions">
              <span className="user-chip">Hi, {user?.name || "Planner"}</span>
              <button
                className="ghost"
                onClick={handleLogout}
                disabled={loading || saving}
              >
                Log out
              </button>
            </div>
          )}
          <button
            className="primary"
            onClick={() => eventDetails && handleUpdateEvent(eventDetails)}
            disabled={!isAuthed || saving}
          >
            {saving ? "Saving..." : "Save Plan"}
          </button>
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      {!isAuthed ? (
        <div className="auth-shell">
          <div className="auth-hero">
            <p className="eyebrow">Welcome</p>
            <h2>Plan memorable events with Eventio.</h2>
            <p className="muted">
              Create an account or sign in to start building a client-ready
              event plan with budgets, guests, and tasks.
            </p>
          </div>
          <div className="auth-card">
            {authMode === "login" ? (
              <Login
                switchMode={() => setAuthMode("signup")}
                onLogin={handleLogin}
                loading={loading}
                error={error}
              />
            ) : (
              <Signup
                switchMode={() => setAuthMode("login")}
                onSignup={handleSignup}
                loading={loading}
                error={error}
              />
            )}
          </div>
        </div>
      ) : loading && !eventDetails ? (
        <p className="muted">Loading your event...</p>
      ) : !eventDetails ? (
        <p className="muted">No event found yet.</p>
      ) : (
        <main className="grid">
          <section className="panel hero" aria-label="Event details">
            <EventDetails
              eventDetails={eventDetails}
              onUpdate={handleUpdateEvent}
              saving={saving}
            />
          </section>

          <section className="panel budget" aria-label="Budget tracker">
            <BudgetTracker budgetLimit={budgetLimit} tasks={tasks} />
          </section>

          <section className="panel guests" aria-label="Guest management">
            <GuestList
              guests={guests}
              onAddGuest={handleAddGuest}
              saving={saving}
            />
          </section>

          <section className="panel tasks" aria-label="Task board">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Tasks</p>
                <h2>Event Task Board</h2>
              </div>
              <div className="inline-controls">
                <input
                  type="text"
                  placeholder="Add a task"
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Cost"
                  value={taskCost}
                  onChange={(e) => setTaskCost(e.target.value)}
                />
                <button
                  className="primary"
                  onClick={handleAddTask}
                  disabled={saving}
                >
                  Add
                </button>
              </div>
            </div>

            <ul className="task-list">
              {tasks.map((task, index) => (
                <li
                  key={`${task.title}-${index}`}
                  className={task.done ? "done" : ""}
                >
                  <div>
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleTask(index)}
                      />
                      <span>{task.title}</span>
                    </label>
                    <p className="subtle">${task.cost.toLocaleString()}</p>
                  </div>
                  <button
                    className="ghost"
                    onClick={() => removeTask(index)}
                    disabled={saving}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </main>
      )}
    </div>
  );
}

export default App;
