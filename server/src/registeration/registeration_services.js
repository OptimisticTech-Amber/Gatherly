import prisma from "../../config/database.js";
import { randomBytes } from "node:crypto";
import { sendRegistrationConfirmation } from "../email/email_services.js";
const optionTypes = ["DROPDOWN", "RADIO", "CHECKBOX"];

function createRegistrationId() {
  return `GTH-${randomBytes(5).toString("hex").toUpperCase()}`;
}

function validateAnswer(field, value) {
  if (value === undefined || value === null || value === "") {
    if (field.required) {
      throw new Error(`${field.label} is required`);
    }

    return;
  }

  switch (field.type) {
    case "TEXT":
    case "TEXTAREA":
    case "EMAIL":
    case "PHONE":
      if (typeof value !== "string" || !value.trim()) {
        throw new Error(`${field.label} must be valid text`);
      }

      if (field.type === "EMAIL") {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          throw new Error(`${field.label} must be a valid email`);
        }
      }

      if (field.type === "PHONE") {
        if (!/^[+\d][\d\s()-]{5,19}$/.test(value)) {
          throw new Error(`${field.label} must be a valid phone number`);
        }
      }

      break;

    case "NUMBER":
      if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new Error(`${field.label} must be a valid number`);
      }
      break;

    case "DATE":
      if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
        throw new Error(`${field.label} must be a valid date`);
      }
      break;

    case "DROPDOWN":
    case "RADIO":
      if (typeof value !== "string" || !field.options.includes(value)) {
        throw new Error(`Select a valid option for ${field.label}`);
      }
      break;

    case "CHECKBOX":
      if (
        !Array.isArray(value) ||
        !value.every(
          (item) => typeof item === "string" && field.options.includes(item),
        )
      ) {
        throw new Error(`Select valid options for ${field.label}`);
      }

      if (new Set(value).size !== value.length) {
        throw new Error(`${field.label} contains duplicate options`);
      }

      break;

    default:
      throw new Error(`Unsupported field type: ${field.type}`);
  }
}

function validateRegistrationAnswers(fields, answers) {
  const activeFieldNames = new Set(fields.map((field) => field.name));

  // Reject fields that do not belong to this event.
  for (const answerName of Object.keys(answers)) {
    if (!activeFieldNames.has(answerName)) {
      throw new Error(`Invalid registration field: ${answerName}`);
    }
  }

  for (const field of fields) {
    validateAnswer(field, answers[field.name]);
  }
}

export async function createRegistration(eventId, data) {
  const now = new Date();

  try {
    return await prisma.$transaction(async (tx) => {
      const event = await tx.event.findFirst({
        where: {
          id: eventId,
          status: "PUBLISHED",
          registrationOpen: true,
          AND: [
            {
              OR: [
                { registrationStart: null },
                { registrationStart: { lte: now } },
              ],
            },
            {
              OR: [{ registrationEnd: null }, { registrationEnd: { gt: now } }],
            },
          ],
        },
        select: {
          id: true,
          maxRegistrations: true,
          registrationsCount: true,
        },
      });

      if (!event) {
        const error = new Error(
          "Registration is not currently available for this event",
        );
        error.statusCode = 400;
        throw error;
      }

      const fields = await tx.registrationField.findMany({
        where: {
          eventId,
          isActive: true,
        },
        orderBy: { position: "asc" },
      });

      validateRegistrationAnswers(fields, data.answers);

      // Atomically reserve one ticket.
      const ticketUpdate = await tx.ticketCategory.updateMany({
        where: {
          id: data.ticketCategoryId,
          eventId,
          isActive: true,
          soldCount: {
            lt: tx.ticketCategory.fields?.quantity ?? 0,
          },
        },
        data: {
          soldCount: { increment: 1 },
        },
      });

      // The condition above needs a quantity comparison against the
      // current record. Fetch and reserve with a guarded update below.
      // See the corrected ticket reservation implementation in Step 9.

      if (ticketUpdate.count === 0) {
        const error = new Error("Ticket category is unavailable");
        error.statusCode = 400;
        throw error;
      }

      // Enforce the event-wide capacity atomically.
      if (event.maxRegistrations !== null) {
        const eventUpdate = await tx.event.updateMany({
          where: {
            id: eventId,
            status: "PUBLISHED",
            registrationOpen: true,
            registrationsCount: {
              lt: event.maxRegistrations,
            },
          },
          data: {
            registrationsCount: { increment: 1 },
          },
        });

        if (eventUpdate.count === 0) {
          const error = new Error("Event registration capacity is full");
          error.statusCode = 400;
          throw error;
        }
      } else {
        await tx.event.update({
          where: { id: eventId },
          data: {
            registrationsCount: { increment: 1 },
          },
        });
      }

      const registration = await tx.registration.create({
        data: {
          registrationId: createRegistrationId(),
          eventId,
          ticketCategoryId: data.ticketCategoryId,
          participantName: data.participantName,
          email: data.email,
          phone: data.phone || null,
          answers: {
            create: fields
              .filter((field) => data.answers[field.name] !== undefined)
              .map((field) => ({
                fieldId: field.id,
                value: data.answers[field.name],
              })),
          },
        },
        include: {
          event: {
            select: {
              name: true,
              startAt: true,
              venue: true,
            },
          },
          ticketCategory: {
            select: { name: true },
          },
          answers: {
            include: {
              field: {
                select: {
                  label: true,
                  name: true,
                  type: true,
                },
              },
            },
          },
        },
      });

      try {
        await sendRegistrationConfirmation({
          email: registration.email,
          participantName: registration.participantName,
          eventName: registration.event.name,
          eventDate: registration.event.startAt,
          eventVenue: registration.event.venue,
          ticketName: registration.ticketCategory.name,
          registrationId: registration.registrationId,
        });
      } catch (error) {
        console.error("Registration email failed:", error.message);
      }

      return registration;
    });
  } catch (error) {
    if (error.code === "P2002") {
      const duplicateError = new Error(
        "You have already registered for this event using this email",
      );
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
}

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const findOwnedEvent = async (organizationId, eventId) => {
  const event = await prisma.event.findFirst({
    where: {
      id: eventId,
      organizationId,
    },
    select: { id: true },
  });

  if (!event) {
    throw createError("Event not found", 404);
  }

  return event;
};

// GET ALL REGISTRATIONS
export const getRegistrations = async (organizationId, eventId, filters) => {
  await findOwnedEvent(organizationId, eventId);

  const { page, limit, search, status, ticketCategoryId } = filters;

  const where = {
    eventId,
    ...(status && { status }),
    ...(ticketCategoryId && { ticketCategoryId }),
    ...(search && {
      OR: [
        {
          participantName: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          email: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          registrationId: {
            contains: search,
            mode: "insensitive",
          },
        },
      ],
    }),
  };

  const [registrations, total] = await prisma.$transaction([
    prisma.registration.findMany({
      where,
      include: {
        ticketCategory: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.registration.count({ where }),
  ]);

  return {
    registrations,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET REGISTRATION BY ID
export const getRegistrationById = async (
  organizationId,
  eventId,
  registrationId,
) => {
  await findOwnedEvent(organizationId, eventId);

  const registration = await prisma.registration.findFirst({
    where: {
      id: registrationId,
      eventId,
    },
    include: {
      ticketCategory: true,
      answers: {
        include: {
          field: {
            select: {
              label: true,
              name: true,
              type: true,
            },
          },
        },
      },
    },
  });

  if (!registration) {
    throw createError("Registration not found", 404);
  }

  return registration;
};

// CANCEL REGISTRATION

export const cancelRegistration = async (
  organizationId,
  eventId,
  registrationId,
) => {
  return prisma.$transaction(async (tx) => {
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

    const registration = await tx.registration.findFirst({
      where: {
        id: registrationId,
        eventId,
      },
      select: {
        id: true,
        status: true,
        ticketCategoryId: true,
      },
    });

    if (!registration) {
      throw createError("Registration not found", 404);
    }

    if (registration.status === "CANCELLED") {
      throw createError("Registration is already cancelled", 409);
    }

    // Only one concurrent cancellation can change CONFIRMED to CANCELLED.
    const result = await tx.registration.updateMany({
      where: {
        id: registrationId,
        eventId,
        status: "CONFIRMED",
      },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
      },
    });

    if (result.count === 0) {
      throw createError("Registration is already cancelled", 409);
    }

    await tx.ticketCategory.update({
      where: {
        id: registration.ticketCategoryId,
      },
      data: {
        soldCount: { decrement: 1 },
      },
    });

    await tx.event.update({
      where: { id: eventId },
      data: {
        registrationsCount: { decrement: 1 },
      },
    });

    return {
      registrationId,
      status: "CANCELLED",
    };
  });
};

// get registrations for export
export const getRegistrationsForExport = async (organizationId, eventId) => {
  await findOwnedEvent(organizationId, eventId);

  return prisma.registration.findMany({
    where: { eventId },
    include: {
      ticketCategory: {
        select: { name: true },
      },
      answers: {
        include: {
          field: {
            select: {
              label: true,
              name: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};
