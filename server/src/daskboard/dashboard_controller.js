
import {
  getDashboardOverview,
  getEventAnalytics,
} from "./dashboard_services.js";

import { z } from "zod";

export const getOverview = async (req, res, next) => {
  try {
    const organizationId = req.user.organizationId;

    const dashboard = await getDashboardOverview(organizationId);

    return res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully",
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
};

export const getEventStats = async (req, res, next) => {
  try {
    const paramsSchema = z.object({
      eventId: z.string().uuid(),
    });

    const validation = paramsSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const organizationId = req.user.organizationId;

    const analytics = await getEventAnalytics(
      organizationId,
      validation.data.eventId
    );

    return res.status(200).json({
      success: true,
      message: "Event analytics fetched successfully",
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};
