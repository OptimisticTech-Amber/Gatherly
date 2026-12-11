import { Router } from "express";
import {
  createRegistration,
  getRegistrations,
  getRegistrationById,
  cancelRegistration,
  exportRegistrations,
} from "./registeration_controller.js";

import { Authenticate } from "../middleware/authenticate_middleware.js";
const router = Router();

// Public route: visitors do not need to log in.
router.post("/public/events/:slug/register", createRegistration);

// ORGANIZER: Protected participant management
router.get("/events/:eventId/registrations", Authenticate, getRegistrations);

// Keep export before the registration ID route.
router.get(
  "/events/:eventId/registrations/export",
  Authenticate,
  exportRegistrations,
);

router.get(
  "/events/:eventId/registrations/:registrationId",
  Authenticate,
  getRegistrationById,
);

router.patch(
  "/events/:eventId/registrations/:registrationId/cancel",
  Authenticate,
  cancelRegistration,
);

export default router;
