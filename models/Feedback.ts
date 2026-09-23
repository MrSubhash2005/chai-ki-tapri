import mongoose, { Schema, Document, Model } from "mongoose";

export interface IFeedback extends Document {
  name?: string;
  email?: string;
  rating?: number;
  message: string;
  status: "unread" | "reviewed" | "archived";
  createdAt: Date;
}

const FeedbackSchema: Schema = new Schema(
  {
    name: { type: String, trim: true, default: "Tapri Yaar" },
    email: { type: String, trim: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["unread", "reviewed", "archived"],
      default: "unread",
      index: true,
    },
  },
  { timestamps: true }
);

export const Feedback: Model<IFeedback> =
  mongoose.models.Feedback || mongoose.model<IFeedback>("Feedback", FeedbackSchema);
