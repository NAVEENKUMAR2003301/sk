import express from "express";
import jwt from "jsonwebtoken";
import Testimonial from "../models/Testimonial.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Only reviews with this many stars (or more) are shown on the public home page
const MIN_HOME_RATING = 4;

const text = (v, max) => String(v ?? "").trim().slice(0, max);

// true when the request carries a valid admin token
const isAdminRequest = (req) => {
  try {
    const auth = req.headers.authorization || "";
    if (!auth.startsWith("Bearer ")) return false;
    jwt.verify(auth.split(" ")[1], process.env.JWT_SECRET);
    return true;
  } catch {
    return false;
  }
};

// PUBLIC — home page carousel: only 4★ and 5★, and not hidden by admin
router.get("/", async (req, res) => {
  try {
    const list = await Testimonial.find({
      rating: { $gte: MIN_HOME_RATING },
      visible: { $ne: false },
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .select("name role message rating createdAt");
    res.json(list);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// ADMIN — every review, whatever the rating
router.get("/all", protect, async (req, res) => {
  try {
    const list = await Testimonial.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// PUBLIC — a visitor submits a review (admin can also add one through the same route)
router.post("/", async (req, res) => {
  try {
    // hidden "website" field: real people leave it empty, bots fill it in
    if (req.body.website) return res.status(201).json({ msg: "Thank you!" });

    const name = text(req.body.name, 60);
    const role = text(req.body.role, 80);
    const message = text(req.body.message, 600);
    const rating = Number(req.body.rating);

    if (!name) return res.status(400).json({ msg: "Please enter your name" });
    if (message.length < 10) return res.status(400).json({ msg: "Please write at least 10 characters" });
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      return res.status(400).json({ msg: "Please choose a rating from 1 to 5" });

    const t = await Testimonial.create({
      name,
      role,
      message,
      rating,
      source: isAdminRequest(req) ? "admin" : "customer",
    });
    res.status(201).json({ msg: "Thank you!", id: t._id });
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// ADMIN — edit a review (or hide/show it)
router.put("/:id", protect, async (req, res) => {
  try {
    const update = {};
    if (req.body.name !== undefined) update.name = text(req.body.name, 60);
    if (req.body.role !== undefined) update.role = text(req.body.role, 80);
    if (req.body.message !== undefined) update.message = text(req.body.message, 600);
    if (req.body.rating !== undefined) update.rating = Number(req.body.rating);
    if (req.body.visible !== undefined) update.visible = Boolean(req.body.visible);

    const t = await Testimonial.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!t) return res.status(404).json({ msg: "Not found" });
    res.json(t);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// ADMIN — delete
router.delete("/:id", protect, async (req, res) => {
  try {
    await Testimonial.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

export default router;
