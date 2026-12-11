import { Router } from "express";
import { Authenticate } from "../middleware/authenticate_middleware.js";
import {
    getFieldsController,
    createFieldController,
    updateFieldController,
    deleteFieldController,
    reorderFieldsController
} from "./registeration_field_controller.js";

const router = Router();

router.use(Authenticate);

router.get("/events/:eventId/fields", getFieldsController);

router.post("/events/:eventId/fields", createFieldController);

// Keep this route before the route containing :fieldId.
router.patch(
  "/events/:eventId/fields/reorder",
  reorderFieldsController
);


router.patch(
  "/events/:eventId/fields/:fieldId",
  updateFieldController
);

router.delete(
  "/events/:eventId/fields/:fieldId",
  deleteFieldController
);

export default router;