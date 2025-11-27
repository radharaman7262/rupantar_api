import multer from "multer";
import fs from "fs";
import path from "path";

const partnerDir = path.join(__dirname, "../uploads/partner");

if (!fs.existsSync(partnerDir)) {
  fs.mkdirSync(partnerDir, { recursive: true });
}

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

export const uploadPartner = multer({ storage: partnerStorage });
