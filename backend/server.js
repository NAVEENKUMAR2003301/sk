import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import eventRoutes from "./routes/events.js";
import enquiryRoutes from "./routes/enquiries.js";
import testimonialRoutes from "./routes/testimonials.js";
import galleryRoutes from "./routes/gallery.js";
import serviceRoutes from "./routes/services.js";
import teamRoutes from "./routes/team.js";
import mahalRoutes from "./routes/mahals.js";

dotenv.config();
const app = express();

// ============================================================
// ✅ CORS CONFIG — allow your Vercel frontend + local dev
// ============================================================
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://sk-zlb5.vercel.app",      // 👈 YOUR FRONTEND URL
  "https://sk-events-fniy.vercel.app", // 👈 YOUR BACKEND URL (self)
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (Postman, curl, mobile apps)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // During dev/debug: allow any *.vercel.app subdomain
      if (origin.endsWith(".vercel.app")) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ============================================================
// ✅ EXPLICIT OPTIONS PREFLIGHT HANDLER
// This ensures Vercel doesn't strip headers on preflight
// ============================================================
app.use((req, res, next) => {
  if (req.method === "OPTIONS") {
    res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
    res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.header("Access-Control-Allow-Credentials", "true");
    return res.sendStatus(200);
  }
  next();
});

// ============================================================
// BODY PARSER
// ============================================================
app.use(express.json({ limit: "10mb" }));

// ============================================================
// DB CONNECTION — awaited per request (needed on Vercel serverless;
// an un-awaited connect that fails crashes the function with a 500)
// ============================================================
app.use(async (req, res, next) => {
  if (req.method === "OPTIONS") return next();
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ msg: "Database connection failed: " + err.message });
  }
});

// ============================================================
// ROUTES
// ============================================================
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/mahals", mahalRoutes);

app.get("/", (req, res) => res.json({ msg: "S.K Events API running ✅" }));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// ============================================================
// START SERVER (local dev only — Vercel uses the export)
// ============================================================
const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => console.log(`✅ Server on http://localhost:${PORT}`));
}

// ✅ Required for Vercel serverless
export default app;