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

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/services", serviceRoutes);

app.get("/", (req, res) => res.json({ msg: "S.K Events API running" }));

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`✅ Server on http://localhost:${PORT}`));
});