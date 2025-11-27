// src/middleware/blog.upload.ts
import multer from "multer";
import fs from "fs";
import path from "path";

const blogDir = path.join(__dirname, "../uploads/blogs");

// Ensure directory exists
if (!fs.existsSync(blogDir)) {
  fs.mkdirSync(blogDir, { recursive: true });
}

const blogStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, blogDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);
    cb(null, "blog-" + uniqueSuffix);
  },
});

export const uploadBlog = multer({ storage: blogStorage });
