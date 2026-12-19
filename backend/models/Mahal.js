import mongoose from "mongoose";

const mahalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    address: { type: String, required: true, trim: true, maxlength: 300 },
    capacity: { type: String, default: "", trim: true, maxlength: 80 }, // free text e.g. "800 guests"
    phone: { type: String, default: "", trim: true, maxlength: 40 },
    description: { type: String, default: "", trim: true, maxlength: 400 },
    mapLink: { type: String, default: "", trim: true, maxlength: 500 }, // Google Maps directions link
    photo: { type: String, default: "" },
    order: { type: Number, default: 0 }, // smaller number shows first
  },
  { timestamps: true }
);

export default mongoose.model("Mahal", mahalSchema);
