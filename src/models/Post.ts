import { Schema, model, models } from "mongoose";

const PostSchema = new Schema(
  {
    groupId: { type: Schema.Types.ObjectId, ref: "ForumGroup", required: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    isLocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

PostSchema.index({ groupId: 1, createdAt: -1 });

export const Post = models.Post ?? model("Post", PostSchema);
