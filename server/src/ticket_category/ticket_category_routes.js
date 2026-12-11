import { Router } from "express";
import  {getTicketsController,
    createTicketController,
    updateTicketController,
    deleteTicketController
} from "./ticket_category_controller.js";

import { Authenticate } from "../middleware/authenticate_middleware.js";
const router = Router();

router.use(Authenticate);

router.get("/events/:eventId/tickets", getTicketsController);

router.post("/events/:eventId/tickets", createTicketController);

router.patch(
  "/events/:eventId/tickets/:ticketId",
  updateTicketController
);

router.delete(
  "/events/:eventId/tickets/:ticketId",
  deleteTicketController
);

export default router;