import express from "express";
import TeamMember from "../models/TeamMember.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../config/cloudinary.js";

const router = express.Router();

const pick = (b) => ({
  name: b.name,
  role: b.role,
  designation: b.designation,
  age: b.age,
  qualification: b.qualification,
  specialist: b.specialist,
  description: b.description,
  order: b.order === "" || b.order === undefined ? 0 : Number(b.order),
});

// PUBLIC — list all members (founder -> manager -> member via `order`)
router.get("/", async (req, res) => {
  try {
    const list = await TeamMember.find().sort({ order: 1, createdAt: 1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// ADMIN — create
router.post("/", protect, upload.single("photo"), async (req, res) => {
  try {
    const data = pick(req.body);
    if (req.file) data.photo = req.file.path;
    const member = await TeamMember.create(data);
    res.status(201).json(member);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// ADMIN — update (photo optional; keeps old photo if none sent)
router.put("/:id", protect, upload.single("photo"), async (req, res) => {
  try {
    const data = pick(req.body);
    if (req.file) data.photo = req.file.path;
    const member = await TeamMember.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!member) return res.status(404).json({ msg: "Member not found" });
    res.json(member);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// ADMIN — delete
router.delete("/:id", protect, async (req, res) => {
  try {
    await TeamMember.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

export default router;
