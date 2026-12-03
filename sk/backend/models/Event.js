import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: {
      type: String,
      enum: ["Wedding", "Birthday", "Corporate", "Reception", "Family", "Catering"],
      required: true,
    },
    description: { type: String, default: "" },
    images: [{ type: String }],
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);