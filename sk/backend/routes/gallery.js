import express from "express";
import GalleryImage from "../models/GalleryImage.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../config/cloudinary.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const images = await GalleryImage.find().sort({ createdAt: -1 });
    res.json(images);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

router.post("/", protect, upload.array("images", 10), async (req, res) => {
  try {
    console.log("--- GALLERY UPLOAD ATTEMPT ---");
    console.log("Body:", req.body);
    console.log("Files:", req.files ? req.files.length : 0);

    const { title, category, description, eventDate, location } = req.body;

    if (!req.files || req.files.length === 0) {
      console.log("❌ No files received");
      return res.status(400).json({ msg: "At least one image is required" });
    }

    const newGalleryItem = await GalleryImage.create({
      title,
      category,
      description,
      eventDate,
      location,
      images: req.files.map((file) => file.path),
    });

    console.log("✅ Gallery item saved:", newGalleryItem._id);
    res.status(201).json(newGalleryItem);
  } catch (err) {
    console.error("❌ GALLERY UPLOAD ERROR:", err);
    res.status(400).json({ msg: err.message });
  }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    await GalleryImage.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

export default router;