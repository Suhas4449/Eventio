import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    cost: { type: Number, default: 0 },
    done: { type: Boolean, default: false },
  },
  { _id: false }
);

const guestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    budgetLimit: { type: Number, default: 0 },
    tasks: { type: [taskSchema], default: [] },
    guests: { type: [guestSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);
