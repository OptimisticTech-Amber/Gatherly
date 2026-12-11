
import { Router } from "express";

import { Authenticate } from "../middleware/authenticate_middleware.js";

import {
  createEventController,
  getEventsController,
  getEventController,
  updateEventController,
  publishEventController,
  closeRegistrationsController,
  reopenRegistrationsController,
  deleteEventController,
} from "./event_controller.js";

const router = Router();

// All event routes require authentication
router.use(Authenticate);

router.post("/", createEventController);
router.get("/", getEventsController);
router.get("/:id", getEventController);
router.patch("/:id", updateEventController);

router.patch("/:id/publish", publishEventController);
router.patch("/:id/close-registration", closeRegistrationsController);
router.patch("/:id/open-registration", reopenRegistrationsController);

router.delete("/:id", deleteEventController);

export default router;
