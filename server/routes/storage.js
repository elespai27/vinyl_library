const express = require("express");
const { randomUUID } = require("crypto");
const admin = require("../firebase");

const router = express.Router();

const ALLOWED_CONTENT_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 700 * 1024; // 700 KB

router.post("/upload", async (req, res) => {
  const { image, filename, contentType, folder = "vinyl-covers" } = req.body;
  const uid = req.user?.uid;

  if (!uid) {
    return res.status(401).json({ error: "unauthorized" });
  }
  if (!image) {
    return res.status(400).json({ error: "image required" });
  }
  if (!["vinyl-covers", "avatars"].includes(folder)) {
    return res.status(400).json({ error: "invalid folder" });
  }
  if (contentType && !ALLOWED_CONTENT_TYPES.includes(contentType)) {
    return res.status(400).json({ error: "invalid content type" });
  }

  try {
    const bucket = admin.storage().bucket();
    const cleanImage = image.includes(",") ? image.split(",")[1] : image;
    const buffer = Buffer.from(cleanImage, "base64");

    if (buffer.length > MAX_IMAGE_BYTES) {
      return res.status(400).json({
        error: "image too large",
      });
    }

    const safeFilename = filename || `${randomUUID()}.png`;
    const destination = `${folder}/${uid}/${Date.now()}-${safeFilename}`;
    const file = bucket.file(destination);

    await file.save(buffer, {
      metadata: {
        contentType: contentType || "image/png",
        metadata: {
          firebaseStorageDownloadTokens: randomUUID(),
        },
      },
      resumable: false,
    });

    const [metadata] = await file.getMetadata();
    const token = metadata.metadata.firebaseStorageDownloadTokens;

    // Generate a public URL for the uploaded file
    const url =
      `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/` +
      `${encodeURIComponent(destination)}?alt=media&token=${token}`;
    res.json({
      success: true,
      path: destination,
      bucket: bucket.name,
      url: url,
    });
  } catch (error) {
    console.error("[storage/upload] upload failed");
    res.status(500).json({
      error: "upload failed",
    });
  }
});

module.exports = router;
