import { Schema, model, models } from "mongoose";

const MentorshipFeedbackSchema = new Schema(
  {
    requestId: { type: Schema.Types.ObjectId, ref: "MentorshipRequest", required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comments: { type: String },
  },
  { timestamps: true }
);

MentorshipFeedbackSchema.index({ requestId: 1 }, { unique: true });

export const MentorshipFeedback =
  models.MentorshipFeedback ?? model("MentorshipFeedback", MentorshipFeedbackSchema);
