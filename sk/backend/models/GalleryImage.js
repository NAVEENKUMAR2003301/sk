import mongoose from "mongoose";

const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    images: [{ type: String }],
    description: { type: String, default: "" },
    eventDate: { type: String, default: "" },
    location: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("GalleryImage", gallerySchema);