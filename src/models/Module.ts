import { Schema, model, models } from "mongoose";

const ModuleSchema = new Schema(
  {
    programId: { type: Schema.Types.ObjectId, ref: "Program", required: true },
    title: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ModuleSchema.index({ programId: 1, title: 1 }, { unique: true });

export const Module = models.Module ?? model("Module", ModuleSchema);
