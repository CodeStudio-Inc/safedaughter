import { Schema, model, models } from "mongoose";

const MentorshipRequestSchema = new Schema(
  {
    mentorId: { type: Schema.Types.ObjectId, ref: "MentorProfile", required: true },
    requesterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    topic: { type: String },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined"],
      default: "pending",
    },
  },
  { timestamps: true }
);

MentorshipRequestSchema.index({ mentorId: 1, requesterId: 1 });

export const MentorshipRequest =
  models.MentorshipRequest ?? model("MentorshipRequest", MentorshipRequestSchema);
