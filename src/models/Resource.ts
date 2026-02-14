import { Schema, model, models } from "mongoose";

const ResourceSchema = new Schema(
  {
    programId: { type: Schema.Types.ObjectId, ref: "Program", required: true },
    title: { type: String, required: true },
    type: { type: String, enum: ["pdf", "link"], required: true },
    url: { type: String, required: true },
  },
  { timestamps: true }
);

ResourceSchema.index({ programId: 1, title: 1 }, { unique: true });

export const Resource = models.Resource ?? model("Resource", ResourceSchema);
