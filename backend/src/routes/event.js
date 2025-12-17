import express from "express";
import jwt from "jsonwebtoken";
import Event from "../models/Event.js";

const router = express.Router();
const jwtSecret = process.env.JWT_SECRET || "dev-secret";

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    const payload = jwt.verify(token, jwtSecret);
    req.userId = payload.sub;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

router.use(requireAuth);

router.get("/", async (req, res) => {
  const events = await Event.find({ ownerId: req.userId }).lean();
  res.json(events);
});

router.post("/", async (req, res) => {
  try {
    const {
      name,
      date,
      time,
      venue,
      budgetLimit = 0,
      tasks = [],
      guests = [],
    } = req.body;
    if (!name || !date || !time || !venue) {
      return res
        .status(400)
        .json({ error: "Name, date, time, and venue are required." });
    }
    const created = await Event.create({
      ownerId: req.userId,
      name,
      date,
      time,
      venue,
      budgetLimit,
      tasks,
      guests,
    });
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create event." });
  }
});

router.get("/:id", async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.id,
    ownerId: req.userId,
  }).lean();
  if (!event) return res.status(404).json({ error: "Event not found." });
  res.json(event);
});

router.put("/:id", async (req, res) => {
  try {
    const update = req.body;
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.userId },
      update,
      { new: true }
    );
    if (!event) return res.status(404).json({ error: "Event not found." });
    res.json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update event." });
  }
});

router.post("/:id/guests", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Guest name required." });
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.userId },
      { $push: { guests: { name } } },
      { new: true }
    );
    if (!event) return res.status(404).json({ error: "Event not found." });
    res.json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add guest." });
  }
});

router.delete("/:id/guests", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Guest name required." });
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.userId },
      { $pull: { guests: { name } } },
      { new: true }
    );
    if (!event) return res.status(404).json({ error: "Event not found." });
    res.json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to remove guest." });
  }
});

router.post("/:id/tasks", async (req, res) => {
  try {
    const { title, cost = 0, done = false } = req.body;
    if (!title) return res.status(400).json({ error: "Task title required." });
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.userId },
      { $push: { tasks: { title, cost, done } } },
      { new: true }
    );
    if (!event) return res.status(404).json({ error: "Event not found." });
    res.json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add task." });
  }
});

router.patch("/:id/tasks/:taskIndex", async (req, res) => {
  try {
    const { taskIndex } = req.params;
    const { done } = req.body;
    const event = await Event.findOne({
      _id: req.params.id,
      ownerId: req.userId,
    });
    if (!event) return res.status(404).json({ error: "Event not found." });
    const idx = Number(taskIndex);
    if (Number.isNaN(idx) || idx < 0 || idx >= event.tasks.length) {
      return res.status(400).json({ error: "Invalid task index." });
    }
    if (typeof done === "boolean") {
      event.tasks[idx].done = done;
    }
    await event.save();
    res.json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update task." });
  }
});

router.delete("/:id/tasks/:taskIndex", async (req, res) => {
  try {
    const { taskIndex } = req.params;
    const event = await Event.findOne({
      _id: req.params.id,
      ownerId: req.userId,
    });
    if (!event) return res.status(404).json({ error: "Event not found." });

    const idx = Number(taskIndex);
    if (Number.isNaN(idx) || idx < 0 || idx >= event.tasks.length) {
      return res.status(400).json({ error: "Invalid task index." });
    }

    event.tasks.splice(idx, 1);
    await event.save();
    res.json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to remove task." });
  }
});

export default router;
