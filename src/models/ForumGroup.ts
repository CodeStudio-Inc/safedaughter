import { Schema, model, models } from "mongoose";

const ForumGroupSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String },
    roles: [{ type: String, required: true }],
  },
  { timestamps: true }
);

export const ForumGroup = models.ForumGroup ?? model("ForumGroup", ForumGroupSchema);
