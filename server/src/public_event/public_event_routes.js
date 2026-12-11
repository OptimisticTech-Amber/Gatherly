import { Router } from "express";
import { getPublicEvent } from "./public-event.controller.js";

const router = Router();

// Public route: no authentication middleware.
router.get("/:slug", getPublicEvent);

export default router;