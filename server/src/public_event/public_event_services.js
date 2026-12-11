import prisma from "../../config/database.js";

export const getPublicEvent = async (slug) => {
  const event = await prisma.event.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      category: true,
      banner: true,
      logo: true,
      startAt: true,
      endAt: true,
      mode: true,
      venue: true,
      organizerName: true,
      contactEmail: true,
      contactPhone: true,
      status: true,
      registrationOpen: true,
      registrationStart: true,
      registrationEnd: true,
      maxRegistrations: true,
      registrationsCount: true,

      landingPage: {
        select: {
          template: true,
          primaryColor: true,
          backgroundColor: true,
          fontFamily: true,
          sections: {
            where: { isVisible: true },
            orderBy: { position: "asc" },
          },
        },
      },

      tickets: {
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          quantity: true,
          soldCount: true,
        },
      },

      fields: {
        where: { isActive: true },
        orderBy: { position: "asc" },
        select: {
          id: true,
          label: true,
          name: true,
          type: true,
          required: true,
          options: true,
          position: true,
        },
      },
    },
  });

  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  const now = new Date();

  const registrationNotStarted =
    event.registrationStart && now < event.registrationStart;

  const registrationEnded =
    event.registrationEnd && now >= event.registrationEnd;

  const eventAtCapacity =
    event.maxRegistrations !== null &&
    event.registrationsCount >= event.maxRegistrations;

  const registrationAvailable =
    event.registrationOpen &&
    !registrationNotStarted &&
    !registrationEnded &&
    !eventAtCapacity;

  return {
    ...event,
    tickets: event.tickets.map((ticket) => ({
      ...ticket,
      availableQuantity: Math.max(
        0,
        ticket.quantity - ticket.soldCount
      ),
    })),
    registrationAvailable,
    remainingCapacity:
      event.maxRegistrations === null
        ? null
        : Math.max(
            0,
            event.maxRegistrations - event.registrationsCount
          ),
  };
}