import { Schema, model, models } from "mongoose";

const ProgressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: "Lesson", required: true },
    completedAt: { type: Date },
    quizScore: { type: Number, min: 0, max: 100 },
  },
  { timestamps: true }
);

ProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

export const Progress = models.Progress ?? model("Progress", ProgressSchema);
