import mongoose from "mongoose";

const testimonialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    role: { type: String, default: "", trim: true, maxlength: 80 },
    message: { type: String, required: true, trim: true, maxlength: 600 },
    rating: { type: Number, required: true, default: 5, min: 1, max: 5 },
    // admin can hide a review from the home page without deleting it
    visible: { type: Boolean, default: true },
    // "customer" = submitted from the website, "admin" = typed in by admin
    // (default "admin" so reviews that already exist keep their meaning)
    source: { type: String, enum: ["customer", "admin"], default: "admin" },
  },
  { timestamps: true }
);

export default mongoose.model("Testimonial", testimonialSchema);
