import {
    getTickets,
    createTicket,
    updateTicket,
    deleteTicket,
} from "./ticket_category_services.js";

import {
  createTicketSchema,
  updateTicketSchema,
} from "./ticket_category_validation.js";

export const getTicketsController = async (req, res) => {
  const tickets = await getTickets(
    req.user.organizationId,
    req.params.eventId
  );

  return res.status(200).json({
    success: true,
    data: tickets,
  });
}

export const createTicketController = async (req, res) => {
  const validation = createTicketSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten(),
    });
  }

  const ticket = await createTicket(
    req.user.organizationId,
    req.params.eventId,
    validation.data
  );

  return res.status(201).json({
    success: true,
    message: "Ticket category created successfully",
    data: ticket,
  });
}

export const updateTicketController = async (req, res) => {
  const validation = updateTicketSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten(),
    });
  }

  const ticket = await updateTicket(
    req.user.organizationId,
    req.params.eventId,
    req.params.ticketId,
    validation.data
  );

  return res.status(200).json({
    success: true,
    message: "Ticket category updated successfully",
    data: ticket,
  });
}

export const deleteTicketController = async (req, res) => {
  await deleteTicket(
    req.user.organizationId,
    req.params.eventId,
    req.params.ticketId
  );

  return res.status(200).json({
    success: true,
    message: "Ticket category deactivated successfully",
  });
}