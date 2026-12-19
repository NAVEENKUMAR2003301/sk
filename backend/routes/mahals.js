import express from "express";
import Mahal from "../models/Mahal.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../config/cloudinary.js";

const router = express.Router();

const clean = (v, max) => String(v ?? "").trim().slice(0, max);

// only real web links are allowed (blocks things like "javascript:...")
const link = (v) => {
  const s = clean(v, 500);
  if (s && !/^https?:\/\//i.test(s)) {
    throw new Error("Map link must start with http:// or https://");
  }
  return s;
};

const pick = (b) => ({
  name: clean(b.name, 100),
  address: clean(b.address, 300),
  capacity: clean(b.capacity, 80),
  phone: clean(b.phone, 40),
  description: clean(b.description, 400),
  mapLink: link(b.mapLink),
  order: b.order === "" || b.order === undefined ? 0 : Number(b.order) || 0,
});

// PUBLIC — list of mahals for the Home page
router.get("/", async (req, res) => {
  try {
    const list = await Mahal.find().sort({ order: 1, createdAt: 1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// ADMIN — add
router.post("/", protect, upload.single("photo"), async (req, res) => {
  try {
    const data = pick(req.body);
    if (req.file) data.photo = req.file.path;
    const mahal = await Mahal.create(data);
    res.status(201).json(mahal);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// ADMIN — edit (keeps the old photo unless a new one is sent)
router.put("/:id", protect, upload.single("photo"), async (req, res) => {
  try {
    const data = pick(req.body);
    if (req.file) data.photo = req.file.path;
    const mahal = await Mahal.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!mahal) return res.status(404).json({ msg: "Mahal not found" });
    res.json(mahal);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// ADMIN — delete
router.delete("/:id", protect, async (req, res) => {
  try {
    await Mahal.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

export default router;
