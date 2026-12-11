
import { Router } from "express";

import { Authenticate } from "../middleware/authenticate_middleware.js";

import {
  getOverview,
  getEventStats,
} from "./dashboard_controller.js";

const router = Router();

router.use(Authenticate);

router.get("/overview", getOverview);

router.get("/events/:eventId", getEventStats);

export default router;
