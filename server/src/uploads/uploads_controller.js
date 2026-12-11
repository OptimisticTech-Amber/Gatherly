
import { uploadImage } from "./uploads_services.js";

export const uploadImageController = async (req, res, next) => {
  try {
    const { purpose, eventId } = req.body;

    const result = await uploadImage(
      req.user.organizationId,
      req.file,
      purpose,
      eventId
    );

    return res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
