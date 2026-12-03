import mongoose, { Schema, Document, Model } from "mongoose";

export interface IActivityLog extends Document {
  action: string;
  category:
    | "auth"
    | "song"
    | "mood"
    | "playlist"
    | "scene"
    | "shayari"
    | "branding"
    | "settings"
    | "media"
    | "profile"
    | "moderation";
  actorId?: string;
  actorEmail?: string;
  details: string;
  ip?: string;
  status: "success" | "failure" | "warning";
  createdAt: Date;
}

const ActivityLogSchema: Schema = new Schema(
  {
    action: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        "auth",
        "song",
        "mood",
        "playlist",
        "scene",
        "shayari",
        "branding",
        "settings",
        "media",
        "profile",
        "moderation",
      ],
      default: "settings",
      index: true,
    },
    actorId: { type: String },
    actorEmail: { type: String },
    details: { type: String, required: true },
    ip: { type: String },
    status: {
      type: String,
      enum: ["success", "failure", "warning"],
      default: "success",
      index: true,
    },
  },
  { timestamps: true }
);

ActivityLogSchema.index({ createdAt: -1 });

export const ActivityLog: Model<IActivityLog> =
  mongoose.models.ActivityLog ||
  mongoose.model<IActivityLog>("ActivityLog", ActivityLogSchema);
