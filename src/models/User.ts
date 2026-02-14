import { Schema, model, models } from "mongoose";

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      required: true,
      enum: [
        "guardian",
        "girl",
        "boy",
        "young_woman",
        "mentor",
        "admin",
      ],
    },
    onboardingCompleted: { type: Boolean, default: false },
    profile: {
      age: { type: Number },
      language: { type: String },
      location: { type: String },
      goals: { type: String },
    },
    guardianConsent: {
      status: {
        type: String,
        enum: ["required", "pending", "granted", "denied"],
        default: "required",
      },
      timestamp: { type: Date },
    },
  },
  { timestamps: true }
);

export const User = models.User ?? model("User", UserSchema);
