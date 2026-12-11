import { Router } from "express";

import { Authenticate } from "../middleware/authenticate_middleware.js";

import {
  getLandingPageController,
  updateLandingPageController,
  createSectionController,
  updateSectionController,
  deleteSectionController,
  reorderSectionsController,
} from "./landing-page.controller.js";

const router = Router();

// All landing-page routes require organization authentication
router.use(Authenticate);

router.get("/events/:eventId/landing-page", getLandingPageController);

router.put("/events/:eventId/landing-page", updateLandingPageController);

router.post("/events/:eventId/landing-page/sections", createSectionController);

router.patch(
  "/events/:eventId/landing-page/sections/reorder",
  reorderSectionsController,
);

router.patch(
  "/events/:eventId/landing-page/sections/:sectionId",
  updateSectionController,
);

router.delete(
  "/events/:eventId/landing-page/sections/:sectionId",
  deleteSectionController,
);

export default router;
