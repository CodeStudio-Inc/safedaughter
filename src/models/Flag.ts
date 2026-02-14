import { Schema, model, models } from "mongoose";

const FlagSchema = new Schema(
  {
    targetType: { type: String, enum: ["post", "comment"], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    reason: { type: String, required: true },
    reporterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["open", "reviewing", "resolved"],
      default: "open",
    },
    notes: { type: String },
  },
  { timestamps: true }
);

FlagSchema.index({ status: 1, createdAt: -1 });

export const Flag = models.Flag ?? model("Flag", FlagSchema);
