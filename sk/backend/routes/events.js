import express from "express";
import Event from "../models/Event.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../config/cloudinary.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: "Not found" });
    res.json(event);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

router.post("/", protect, upload.array("images", 10), async (req, res) => {
  try {
    const { title, category, description, isFeatured } = req.body;
    const images = req.files?.map((f) => f.path) || [];
    const event = await Event.create({
      title,
      category,
      description,
      images,
      isFeatured: isFeatured === "true",
    });
    res.status(201).json(event);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

router.put("/:id", protect, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(event);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

export default router;