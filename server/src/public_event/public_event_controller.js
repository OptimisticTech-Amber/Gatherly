import { getPublicEvent as fetchPublicEvent } from "./public_event_services.js";
import { publicEventSlugSchema } from "./public_event_validation.js";

export const getPublicEvent = async (req, res) => {
  const validation = publicEventSlugSchema.safeParse(req.params);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid event slug",
    });
  }

  const event = await fetchPublicEvent(validation.data.slug);

  return res.status(200).json({
    success: true,
    data: event,
  });
};
