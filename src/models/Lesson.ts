import { Schema, model, models } from "mongoose";

const LessonSchema = new Schema(
  {
    moduleId: { type: Schema.Types.ObjectId, ref: "Module", required: true },
    title: { type: String, required: true },
    content: { type: String },
    videoUrl: { type: String },
    pdfUrl: { type: String },
    quiz: {
      question: { type: String },
      options: [{ type: String }],
      answerIndex: { type: Number },
    },
  },
  { timestamps: true }
);

LessonSchema.index({ moduleId: 1, title: 1 }, { unique: true });

export const Lesson = models.Lesson ?? model("Lesson", LessonSchema);
