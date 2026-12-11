
import multer from "multer";

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const multerUpload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      const error = new Error(
        "Only JPG, PNG, and WEBP images are allowed"
      );

      error.statusCode = 400;
      return callback(error);
    }

    callback(null, true);
  },
});

export const uploadSingleImage = (req, res, next) => {
  multerUpload.single("image")(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        error.statusCode = 400;

        if (error.code === "LIMIT_FILE_SIZE") {
          error.message = "Image size cannot exceed 5 MB";
        }

        if (error.code === "LIMIT_UNEXPECTED_FILE") {
          error.message = "Upload exactly one image using the image field";
        }
      }

      return next(error);
    }

    next();
  });
};
