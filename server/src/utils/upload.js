import multer from "multer";
import cloudinary from "../config/cloudinary.js";

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    file.mimetype.startsWith("image/") ? cb(null, true) : cb(new Error("Only image files are allowed")),
});

export function uploadBuffer(buffer, folder = "plinth") {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder, resource_type: "image" }, (err, result) =>
        err ? reject(err) : resolve({ public_id: result.public_id, url: result.secure_url })
      )
      .end(buffer);
  });
}

export const uploadMany = (files = [], folder) => Promise.all(files.map((f) => uploadBuffer(f.buffer, folder)));

export const removeImage = (publicId) => (publicId ? cloudinary.uploader.destroy(publicId).catch(() => {}) : null);
