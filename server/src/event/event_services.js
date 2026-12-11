
import crypto from "crypto";
import prisma from "../config/database.js";

// Generate a URL-friendly event slug
const generateSlug = (name) => {
    const baseSlug = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const uniqueSuffix = crypto.randomBytes(3).toString("hex");

    return `${baseSlug}-${uniqueSuffix}`;
}

// Create event
export const createEvent = async (organizationId, data) => {
    const event = await prisma.event.create({
        data: {
            ...data,
            slug: generateSlug(data.name),
            organizationId,

            // Create a default landing page for this event
            landingPage: {
                create: {},
            },
        },
        include: {
            landingPage: true,
        },
    });

    return event;
}

// get all the organization events
export const getEvents = async(organizationId, filters = {})=> {
    const { status, search, page = 1, limit = 10 } = filters;

    const where = {
        organizationId,
        ...(status ? { status } : {}),
        ...(search
            ? {
                name: {
                    contains: search,
                    mode: "insensitive",
                },
            }
            : {}),
    };

    const [events, total] = await prisma.$transaction([
        prisma.event.findMany({
            where,
            orderBy: {
                createdAt: "desc",
            },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma.event.count({ where }),
    ]);

    return {
        events,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
}

// GET SINGLE EVENT
export async function getEventById(organizationId, eventId) {
    const event = await prisma.event.findFirst({
        where: {
            id: eventId,
            organizationId,
        },
        include: {
            landingPage: {
                include: {
                    sections: {
                        orderBy: {
                            position: "asc",
                        },
                    },
                },
            },
            tickets: true,
            fields: {
                orderBy: {
                    position: "asc",
                },
            },
        },
    });

    if (!event) {
        const error = new Error("Event not found");
        error.statusCode = 404;
        throw error;
    }

    return event;
}

// UPDATE EVENT
export async function updateEvent(organizationId, eventId, data) {
    const existingEvent = await prisma.event.findFirst({
        where: {
            id: eventId,
            organizationId,
        },
    });

    if (!existingEvent) {
        const error = new Error("Event not found");
        error.statusCode = 404;
        throw error;
    }

    // Validate the final dates, including unchanged values
    const startAt = data.startAt ?? existingEvent.startAt;
    const endAt = data.endAt ?? existingEvent.endAt;

    if (endAt <= startAt) {
        const error = new Error(
            "Event end time must be after start time"
        );
        error.statusCode = 400;
        throw error;
    }

    const event = await prisma.event.update({
        where: {
            id: eventId,
        },
        data,
    });

    return event;
}

// PUBLISH EVENT
export async function publishEvent(organizationId, eventId) {
    const event = await prisma.event.findFirst({
        where: {
            id: eventId,
            organizationId,
        },
        include: {
            landingPage: true,
            tickets: true,
        },
    });

    if (!event) {
        const error = new Error("Event not found");
        error.statusCode = 404;
        throw error;
    }

    if (event.status === "CANCELLED") {
        const error = new Error("Cancelled events cannot be published");
        error.statusCode = 400;
        throw error;
    }

    const missingRequirements = [];
    if (!event.landingPage) {
        missingRequirements.push("a landing page");
    }
    if (event.tickets.length === 0) {
        missingRequirements.push("at least one ticket category");
    }

    if (missingRequirements.length > 0) {
        const requirements = missingRequirements.join(" and ");
        const error = new Error(`Create ${requirements} before publishing`);
        error.statusCode = 400;
        throw error;
    }

    return prisma.event.update({
        where: {
            id: eventId,
        },
        data: {
            status: "PUBLISHED",
        },
    });
}

// CLOSE REGISTRATIONS
export async function closeRegistrations(organizationId, eventId) {
    const result = await prisma.event.updateMany({
        where: {
            id: eventId,
            organizationId,
        },
        data: {
            registrationOpen: false,
        },
    });

    if (result.count === 0) {
        const error = new Error("Event not found");
        error.statusCode = 404;
        throw error;
    }

    return prisma.event.findUnique({
        where: { id: eventId },
    });
}

// REOPEN REGISTRATIONS
export async function reopenRegistrations(organizationId, eventId) {
    const event = await prisma.event.findFirst({
        where: {
            id: eventId,
            organizationId,
        },
    });

    if (!event) {
        const error = new Error("Event not found");
        error.statusCode = 404;
        throw error;
    }

    if (event.status !== "PUBLISHED") {
        const error = new Error("Only published events can accept registrations");
        error.statusCode = 400;
        throw error;
    }

    return prisma.event.update({
        where: {
            id: eventId,
        },
        data: {
            registrationOpen: true,
        },
    });
}

// DELETE EVENT
export async function deleteEvent(organizationId, eventId) {
    const event = await prisma.event.findFirst({
        where: {
            id: eventId,
            organizationId,
        },
    });

    if (!event) {
        const error = new Error("Event not found");
        error.statusCode = 404;
        throw error;
    }

    if (event.registrationsCount > 0) {
        const error = new Error(
            "This event has registrations. Cancel it instead of deleting it."
        );
        error.statusCode = 400;
        throw error;
    }

    await prisma.event.delete({
        where: {
            id: eventId,
        },
    });

    return true;
}
