import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Router } from "express";
import multer from "multer";
import { authenticate } from "../middleware/auth.js";

const router = Router();
const uploadDirectory = fileURLToPath(new URL("../../uploads/", import.meta.url));
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

function detectImage(buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { extension: "png", mimeType: "image/png" };
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { extension: "jpg", mimeType: "image/jpeg" };
  }
  if (
    buffer.length >= 12
    && buffer.toString("ascii", 0, 4) === "RIFF"
    && buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { extension: "webp", mimeType: "image/webp" };
  }
  return null;
}

router.post("/", authenticate, upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Pilih file gambar untuk diunggah." });
    const image = detectImage(req.file.buffer);
    if (!image || req.file.mimetype !== image.mimeType) {
      return res.status(400).json({ message: "Format gambar harus PNG, JPEG, atau WebP yang valid." });
    }

    await mkdir(uploadDirectory, { recursive: true });
    const filename = `${randomUUID()}.${image.extension}`;
    await writeFile(path.join(uploadDirectory, filename), req.file.buffer, { flag: "wx" });
    res.status(201).json({ url: `/uploads/${filename}`, mimeType: image.mimeType });
  } catch (error) {
    next(error);
  }
});

export default router;
