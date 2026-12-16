import mongoose from "mongoose";

const teamMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // founder | manager | member
    role: {
      type: String,
      enum: ["founder", "manager", "member"],
      required: true,
      default: "member",
    },
    designation: { type: String, default: "", trim: true }, // e.g. "Head Chef"
    age: { type: Number, required: true, min: 1, max: 120 },
    qualification: { type: String, required: true, trim: true },
    specialist: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true }, // optional
    photo: { type: String, default: "" },
    order: { type: Number, default: 0 }, // smaller number shows first
  },
  { timestamps: true }
);

export default mongoose.model("TeamMember", teamMemberSchema);
