
import prisma from "../../config/database.js";

const findOwnedEvent = async (organizationId, eventId) => {
  const event = await prisma.event.findFirst({
    where: {
      id: eventId,
      organizationId,
    },
    select: {
      id: true,
      maxRegistrations: true,
      registrationsCount: true,
    },
  });

  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  return event;
};

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// GET ALL TICKETS
export const getTickets = async (organizationId, eventId) => {
  await findOwnedEvent(organizationId, eventId);

  return prisma.ticketCategory.findMany({
    where: { eventId },
    orderBy: { createdAt: "asc" },
  });
};

// CREATE TICKET
export const createTicket = async (organizationId, eventId, data) => {
  return prisma.$transaction(
    async (tx) => {
      const event = await tx.event.findFirst({
        where: {
          id: eventId,
          organizationId,
        },
        select: {
          id: true,
          maxRegistrations: true,
        },
      });

      if (!event) {
        throw createError("Event not found", 404);
      }

      // Lock the event row to serialize capacity changes.
      await tx.$queryRaw`
        SELECT id FROM "Event"
        WHERE id = ${eventId}
        FOR UPDATE
      `;

      const tickets = await tx.ticketCategory.findMany({
        where: {
          eventId,
          isActive: true,
        },
        select: { quantity: true },
      });

      const totalQuantity = tickets.reduce(
        (total, ticket) => total + ticket.quantity,
        0
      );

      if (
        event.maxRegistrations !== null &&
        totalQuantity + data.quantity > event.maxRegistrations
      ) {
        throw createError(
          "Total ticket quantity cannot exceed the event capacity"
        );
      }

      return tx.ticketCategory.create({
        data: {
          ...data,
          eventId,
        },
      });
    },
    {
      isolationLevel: "Serializable",
    }
  );
};

// UPDATE TICKET
export const updateTicket = async (
  organizationId,
  eventId,
  ticketId,
  data
) => {
  return prisma.$transaction(
    async (tx) => {
      const event = await tx.event.findFirst({
        where: {
          id: eventId,
          organizationId,
        },
        select: {
          id: true,
          maxRegistrations: true,
        },
      });

      if (!event) {
        throw createError("Event not found", 404);
      }

      // Serialize ticket capacity changes for this event.
      await tx.$queryRaw`
        SELECT id FROM "Event"
        WHERE id = ${eventId}
        FOR UPDATE
      `;

      const ticket = await tx.ticketCategory.findFirst({
        where: {
          id: ticketId,
          eventId,
        },
      });

      if (!ticket) {
        throw createError("Ticket category not found", 404);
      }

      const willBeActive = data.isActive ?? ticket.isActive;
      const nextQuantity = data.quantity ?? ticket.quantity;

      if (nextQuantity < ticket.soldCount) {
        throw createError(
          `Quantity cannot be less than ${ticket.soldCount} tickets already sold`
        );
      }

      // Validate total capacity when the ticket is active.
      if (willBeActive) {
        const otherTickets = await tx.ticketCategory.findMany({
          where: {
            eventId,
            isActive: true,
            id: { not: ticketId },
          },
          select: { quantity: true },
        });

        const otherQuantity = otherTickets.reduce(
          (total, item) => total + item.quantity,
          0
        );

        if (
          event.maxRegistrations !== null &&
          otherQuantity + nextQuantity > event.maxRegistrations
        ) {
          throw createError(
            "Total ticket quantity cannot exceed the event capacity"
          );
        }
      }

      // Prevent deactivating tickets that have existing registrations.
      if (!willBeActive && ticket.soldCount > 0) {
        throw createError(
          "Tickets with existing registrations cannot be deactivated"
        );
      }

      return tx.ticketCategory.update({
        where: { id: ticketId },
        data,
      });
    },
    {
      isolationLevel: "Serializable",
    }
  );
};

// DELETE / DEACTIVATE TICKET
export const deleteTicket = async (
  organizationId,
  eventId,
  ticketId
) => {
  return prisma.$transaction(
    async (tx) => {
      const event = await tx.event.findFirst({
        where: {
          id: eventId,
          organizationId,
        },
        select: { id: true },
      });

      if (!event) {
        throw createError("Event not found", 404);
      }

      await tx.$queryRaw`
        SELECT id FROM "Event"
        WHERE id = ${eventId}
        FOR UPDATE
      `;

      const ticket = await tx.ticketCategory.findFirst({
        where: {
          id: ticketId,
          eventId,
        },
      });

      if (!ticket) {
        throw createError("Ticket category not found", 404);
      }

      if (ticket.soldCount > 0) {
        throw createError(
          "This ticket has registrations and cannot be deleted. Deactivate it instead."
        );
      }

      return tx.ticketCategory.update({
        where: { id: ticketId },
        data: { isActive: false },
      });
    },
    {
      isolationLevel: "Serializable",
    }
  );
};
