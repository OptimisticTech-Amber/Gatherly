
import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.js";

import {
  getOverview,
  getEventStats,
} from "./dashboard.controller.js";

const router = Router();

router.use(authenticate);

router.get("/overview", getOverview);

router.get("/events/:eventId", getEventStats);

export default router;
