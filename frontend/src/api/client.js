const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000/api";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error || `Request failed with ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  signup: (payload) =>
    request("/auth/signup", { method: "POST", body: payload }),
  listEvents: (token) => request("/events", { token }),
  createEvent: (token, payload) =>
    request("/events", { method: "POST", body: payload, token }),
  updateEvent: (token, id, payload) =>
    request(`/events/${id}`, { method: "PUT", body: payload, token }),
  addGuest: (token, id, name) =>
    request(`/events/${id}/guests`, {
      method: "POST",
      body: { name },
      token,
    }),
  removeGuest: (token, id, name) =>
    request(`/events/${id}/guests`, {
      method: "DELETE",
      body: { name },
      token,
    }),
  addTask: (token, id, payload) =>
    request(`/events/${id}/tasks`, { method: "POST", body: payload, token }),
  toggleTask: (token, id, taskIndex, done) =>
    request(`/events/${id}/tasks/${taskIndex}`, {
      method: "PATCH",
      body: { done },
      token,
    }),
  removeTask: (token, id, taskIndex) =>
    request(`/events/${id}/tasks/${taskIndex}`, {
      method: "DELETE",
      token,
    }),
};

export function buildDefaultEvent() {
  return {
    name: "Aurora Product Launch",
    date: "2025-02-14",
    time: "18:30",
    venue: "Seaside Pavilion, Newport",
    budgetLimit: 3000,
    guests: [
      { name: "Jordan Lee" },
      { name: "Priya Kapoor" },
      { name: "Sam Chen" },
      { name: "Alexis Morgan" },
    ],
    tasks: [
      { title: "Book venue", cost: 1200, done: true },
      { title: "Arrange catering", cost: 900, done: false },
      { title: "Design invitations", cost: 250, done: false },
    ],
  };
}
