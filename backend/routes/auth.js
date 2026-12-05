import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

const router = express.Router();

/* ============================================================
   POST /api/auth/seed
   Creates the admin account once, using values from .env
   ============================================================ */
router.post("/seed", async (req, res) => {
  try {
    const exists = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
    if (exists) {
      return res.json({ msg: "Admin already exists" });
    }

    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    await Admin.create({
      email: process.env.ADMIN_EMAIL,
      password: hash,
    });

    res.json({ msg: "Admin created successfully" });
  } catch (err) {
    console.error("SEED ERROR:", err);
    res.status(500).json({ msg: err.message });
  }
});

/* ============================================================
   POST /api/auth/login
   Validates credentials, returns a JWT token valid for 7 days
   ============================================================ */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("LOGIN ATTEMPT:", {
      email,
      passwordLength: password?.length,
    });

    if (!email || !password) {
      return res.status(400).json({ msg: "Email and password required" });
    }

    const admin = await Admin.findOne({ email });
    console.log("ADMIN FOUND:", admin ? admin.email : "NONE");

    if (!admin) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const passwordMatch = await bcrypt.compare(password, admin.password);
    console.log("PASSWORD MATCH:", passwordMatch);

    if (!passwordMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: admin._id, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ token });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ msg: err.message });
  }
});

/* ============================================================
   POST /api/auth/reset
   ⚠️ TEMPORARY — deletes all admins and recreates from .env
   Remove this route before deploying to production
   ============================================================ */
router.post("/reset", async (req, res) => {
  try {
    await Admin.deleteMany({});
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    await Admin.create({
      email: process.env.ADMIN_EMAIL,
      password: hash,
    });
    res.json({ msg: "Admin reset with fresh password from .env" });
  } catch (err) {
    console.error("RESET ERROR:", err);
    res.status(500).json({ msg: err.message });
  }
});

/* ============================================================
   GET /api/auth/verify
   Optional: checks if a token is still valid
   ============================================================ */
router.get("/verify", (req, res) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    return res.status(401).json({ valid: false });
  }
  try {
    const decoded = jwt.verify(auth.split(" ")[1], process.env.JWT_SECRET);
    res.json({ valid: true, admin: decoded });
  } catch {
    res.status(401).json({ valid: false });
  }
});

export default router;