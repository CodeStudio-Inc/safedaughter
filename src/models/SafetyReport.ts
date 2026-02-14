import { Schema, model, models } from "mongoose";

const AuditEntrySchema = new Schema(
  {
    actorUserId: { type: Schema.Types.ObjectId, ref: "User" },
    actionType: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    before: { type: String },
    after: { type: String },
    note: { type: String },
  },
  { _id: false }
);

const AttachmentMetaSchema = new Schema(
  {
    name: { type: String, required: true },
    type: { type: String, required: true },
    size: { type: Number, required: true },
    storedUrl: { type: String },
  },
  { _id: false }
);

const SafetyReportSchema = new Schema(
  {
    title: { type: String },
    description: { type: String, required: true, maxlength: 10000 },
    
    category: {
      type: String,
      required: true,
      enum: [
        "harassment",
        "abuse",
        "forced_marriage_risk",
        "trafficking_risk",
        "domestic_violence",
        "online_exploitation",
        "other",
      ],
    },
    tags: [{ type: String }],
    
    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["new", "in_review", "escalated", "closed"],
      default: "new",
    },
    
    happenedWhen: { type: Date },
    happenedWhenApprox: { type: String, maxlength: 500 },
    happenedWhere: { type: String, maxlength: 500 },
    
    peopleInvolved: { type: String, maxlength: 2000 },
    witnesses: { type: String, maxlength: 2000 },
    
    injuriesOrDamage: { type: String, maxlength: 2000 },
    immediateDanger: { type: Boolean, default: false },
    
    contactedSomeoneAlready: {
      type: String,
      enum: ["none", "guardian", "mentor", "clinic", "police", "other"],
    },
    responseDetails: { type: String, maxlength: 2000 },
    
    reporterType: {
      type: String,
      enum: ["anonymous", "user"],
      default: "anonymous",
    },
    linkToAccount: { type: Boolean, default: false },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    
    contactInfo: { type: String, maxlength: 500 },
    preferredContactMethod: {
      type: String,
      enum: ["none", "phone", "email"],
    },
    safeTimeToContact: { type: String, maxlength: 500 },
    
    attachments: [AttachmentMetaSchema],
    
    assignedTo: { type: Schema.Types.Mixed },
    internalNotes: [{ type: String }],
    linkedInstitutions: [{ type: String }],
    linkedIndividuals: [{ type: Schema.Types.Mixed }],
    flags: [{ type: String }],
    
    auditTrail: [AuditEntrySchema],
  },
  { timestamps: true }
);

// Indexes for efficient triage queries
SafetyReportSchema.index({ status: 1, createdAt: -1 });
SafetyReportSchema.index({ severity: 1, createdAt: -1 });
SafetyReportSchema.index({ category: 1, createdAt: -1 });
SafetyReportSchema.index({ immediateDanger: 1, createdAt: -1 });
SafetyReportSchema.index({ status: 1, severity: 1, createdAt: -1 });

export const SafetyReport =
  models.SafetyReport ?? model("SafetyReport", SafetyReportSchema);
