import { Schema, model, models } from "mongoose";

const EventSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    location: { type: String },
    startAt: { type: Date, required: true },
    endAt: { type: Date },
    capacity: { type: Number },
  },
  { timestamps: true }
);

EventSchema.index({ startAt: 1 });

export const Event = models.Event ?? model("Event", EventSchema);
