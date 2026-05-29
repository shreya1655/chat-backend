import express from "express";
import cors from "cors";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const app = express();

/* CORS FIX */
app.use(cors({
  origin: "*"
}));

app.use(express.json());

/* FILE UPLOAD */
const upload = multer({ dest: "uploads/" });

/* CLOUDINARY */
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET
});

/* HEALTH CHECK */
app.get("/", (req, res) => {
  res.send("Backend running 🚀");
});

/* UPLOAD ROUTE */
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    console.log("UPLOAD HIT");

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: "auto"
    });

    fs.unlinkSync(req.file.path);

    return res.json({
      url: result.secure_url
    });

  } catch (err) {
    console.log("UPLOAD ERROR:", err);
    return res.status(500).json({ error: "Upload failed" });
  }
});

/* START SERVER */
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});