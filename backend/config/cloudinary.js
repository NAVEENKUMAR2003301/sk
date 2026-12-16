import cloudinary from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import dotenv from "dotenv";
dotenv.config();

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary.v2,
  params: {
    folder: "sk-events",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    // Keep the WHOLE picture: only shrink very large photos (crop:"limit" never crops,
    // never enlarges, keeps the original aspect ratio) and let Cloudinary tune quality.
    transformation: [{ width: 2400, height: 2400, crop: "limit", quality: "auto" }],
  },
});

export const upload = multer({ storage });
export default cloudinary.v2;