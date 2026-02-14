import { Schema, model, models } from "mongoose";

const ProgramSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    summary: { type: String, required: true },
    objectives: [{ type: String }],
  },
  { timestamps: true }
);

export const Program = models.Program ?? model("Program", ProgramSchema);
