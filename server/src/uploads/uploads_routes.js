
import { Router } from "express";

import { Authenticate } from "../middleware/authenticate_middleware.js";
import { uploadSingleImage } from "../middleware/upload_middleware.js";
import { uploadImageController } from "./uploads_controller.js";

const router = Router();

router.post(
  "/image",
  Authenticate,
  uploadSingleImage,
  uploadImageController
);

export default router;
