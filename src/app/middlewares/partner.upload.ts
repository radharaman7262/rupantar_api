// src/middleware/partner.upload.ts
import multer from "multer";
import fs from "fs";
import path from "path";

// Define partner upload directory
const partnerDir = path.join(__dirname, "../uploads/partner");

// Ensure the directory exists
if (!fs.existsSync(partnerDir)) {
  fs.mkdirSync(partnerDir, { recursive: true });
}

// Create Multer storage just for partner uploads
const partnerStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, partnerDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);
    cb(null, "partner-" + uniqueSuffix);
  },
});

// Export only for partner uploads
export const uploadPartner = multer({ storage: partnerStorage });
