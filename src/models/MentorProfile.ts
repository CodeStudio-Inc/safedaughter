import { Schema, model, models } from "mongoose";

const MentorProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    bio: { type: String },
    topics: [{ type: String }],
    location: { type: String },
    availabilityNote: { type: String },
  },
  { timestamps: true }
);

MentorProfileSchema.index({ userId: 1 }, { unique: true });

export const MentorProfile =
  models.MentorProfile ?? model("MentorProfile", MentorProfileSchema);
