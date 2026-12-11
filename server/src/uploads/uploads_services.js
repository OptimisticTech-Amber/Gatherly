
import cloudinary from "../../config/cloudinary.js";
import prisma from "../../config/database.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const uploadToCloudinary = (file, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [
          {
            quality: "auto",
            fetch_format: "auto",
          },
        ],
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      }
    );

    stream.end(file.buffer);
  });
};

export const uploadImage = async (
  organizationId,
  file,
  purpose,
  eventId
) => {
  if (!file) {
    throw createError("Please select an image");
  }

  const validPurposes = [
    "ORGANIZATION_LOGO",
    "EVENT_BANNER",
    "EVENT_LOGO",
    "LANDING_PAGE",
  ];

  if (!validPurposes.includes(purpose)) {
    throw createError("Invalid image upload purpose");
  }

  // Event-specific images must belong to the logged-in organization.
  if (purpose !== "ORGANIZATION_LOGO") {
    if (!eventId) {
      throw createError("Event ID is required for this image");
    }

    const event = await prisma.event.findFirst({
      where: {
        id: eventId,
        organizationId,
      },
      select: { id: true },
    });

    if (!event) {
      throw createError("Event not found", 404);
    }
  }

  let folder = `gatherly/${organizationId}`;

  if (eventId) {
    folder += `/${eventId}`;
  }

  const result = await uploadToCloudinary(file, folder);

  return {
    url: result.secure_url,
    publicId: result.public_id,
    format: result.format,
    bytes: result.bytes,
    width: result.width,
    height: result.height,
  };
};
