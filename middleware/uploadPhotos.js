const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const multer = require("multer");

const uploadsDirectory = path.join(__dirname, "..", "uploads");
const maxPhotoSizeMegabytes = 20;
const extensionsByMimeType = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

fs.mkdirSync(uploadsDirectory, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => {
      callback(null, uploadsDirectory);
    },
    filename: (_req, file, callback) => {
      const extension = extensionsByMimeType[file.mimetype];
      callback(null, `${crypto.randomBytes(16).toString("hex")}${extension}`);
    },
  }),
  limits: {
    fileSize: maxPhotoSizeMegabytes * 1024 * 1024,
    files: 10,
  },
  fileFilter: (_req, file, callback) => {
    if (!extensionsByMimeType[file.mimetype]) {
      const error = new Error("Upload JPEG, PNG, WebP, or GIF images only.");
      error.statusCode = 400;
      return callback(error);
    }

    return callback(null, true);
  },
});

async function removeUploadedPhotos(files = []) {
  const results = await Promise.allSettled(
    files.map((file) => fs.promises.unlink(file.path)),
  );

  for (const result of results) {
    if (
      result.status === "rejected" &&
      result.reason.code !== "ENOENT"
    ) {
      console.error("Could not remove uploaded photo:", result.reason);
    }
  }
}

function uploadPhotos(req, res, next) {
  upload.array("photos", 10)(req, res, async (error) => {
    if (error) {
      await removeUploadedPhotos(req.files);
      const status =
        error.statusCode || (error instanceof multer.MulterError ? 400 : 500);
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? `Each photo must be ${maxPhotoSizeMegabytes} MB or smaller.`
          : error.message;
      return res.status(status).json({ message });
    }

    if (typeof req.body?.payload === "string") {
      try {
        const payload = JSON.parse(req.body.payload);
        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
          throw new Error("Expected an object payload.");
        }
        req.body = payload;
      } catch {
        await removeUploadedPhotos(req.files);
        return res.status(400).json({ message: "Invalid form data." });
      }
    }

    return next();
  });
}

module.exports = uploadPhotos;
module.exports.removeUploadedPhotos = removeUploadedPhotos;
