import express from "express";
import Service from "../models/Service.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../config/cloudinary.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.json(services);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

router.post("/", protect, upload.single("image"), async (req, res) => {
  try {
    const { title, description, icon } = req.body;
    const image = req.file ? req.file.path : "";

    const service = await Service.create({ title, description, icon, image });
    res.status(201).json(service);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

export default router;