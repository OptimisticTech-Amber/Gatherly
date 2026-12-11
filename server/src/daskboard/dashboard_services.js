
import prisma from "../../config/database.js";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Main organization dashboard
export const getDashboardOverview = async (organizationId) => {
  const now = new Date();

  const [
    totalEvents,
    publishedEvents,
    draftEvents,
    confirmedRegistrations,
    cancelledRegistrations,
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  ] = await Promise.all([
    prisma.event.count({
      where: { organizationId },
    }),

    prisma.event.count({
      where: { organizationId, status: "PUBLISHED" },
    }),

    prisma.event.count({
      where: { organizationId, status: "DRAFT" },
    }),

    prisma.registration.count({
      where: {
        status: "CONFIRMED",
        event: { is: { organizationId } },
      },
    }),

    prisma.registration.count({
      where: {
        status: "CANCELLED",
        event: { is: { organizationId } },
      },
    }),

    prisma.event.findMany({
      where: {
        organizationId,
        status: "PUBLISHED",
        startAt: { gte: now },
      },
      orderBy: { startAt: "asc" },
      take: 5,
      select: {
        id: true,
        name: true,
        slug: true,
        startAt: true,
        endAt: true,
        mode: true,
        venue: true,
        banner: true,
        registrationsCount: true,
        maxRegistrations: true,
      },
    }),

    prisma.event.findMany({
      where: {
        organizationId,
        status: "PUBLISHED",
        endAt: { lt: now },
      },
      orderBy: { endAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        slug: true,
        startAt: true,
        endAt: true,
        registrationsCount: true,
        maxRegistrations: true,
      },
    }),

    prisma.registration.findMany({
      where: {
        event: { is: { organizationId } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        registrationId: true,
        participantName: true,
        email: true,
        status: true,
        createdAt: true,
        event: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        ticketCategory: {
          select: {
            name: true,
          },
        },
      },
    }),
  ]);

  return {
    stats: {
      totalEvents,
      publishedEvents,
      draftEvents,
      confirmedRegistrations,
      cancelledRegistrations,
    },
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  };
};

// Individual event analytics
export const getEventAnalytics = async (organizationId, eventId) => {
  const event = await prisma.event.findFirst({
    where: {
      id: eventId,
      organizationId,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      startAt: true,
      endAt: true,
      maxRegistrations: true,
      registrationsCount: true,
    },
  });

  if (!event) {
    throw createError("Event not found", 404);
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setUTCHours(0, 0, 0, 0);
  thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 29);

  const [
    confirmedCount,
    cancelledCount,
    tickets,
    recentRegistrations,
    registrationsLast30Days,
  ] = await Promise.all([
    prisma.registration.count({
      where: {
        eventId,
        status: "CONFIRMED",
      },
    }),

    prisma.registration.count({
      where: {
        eventId,
        status: "CANCELLED",
      },
    }),

    prisma.ticketCategory.findMany({
      where: { eventId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        quantity: true,
        soldCount: true,
        isActive: true,
      },
    }),

    prisma.registration.findMany({
      where: { eventId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        registrationId: true,
        participantName: true,
        email: true,
        status: true,
        createdAt: true,
        ticketCategory: {
          select: { name: true },
        },
      },
    }),

    prisma.registration.findMany({
      where: {
        eventId,
        status: "CONFIRMED",
        createdAt: { gte: thirtyDaysAgo },
      },
      select: {
        createdAt: true,
      },
    }),
  ]);

  // Prepare a 30-day trend, including days with zero registrations.
  const trendMap = new Map();

  for (let i = 0; i < 30; i++) {
    const date = new Date(thirtyDaysAgo);
    date.setUTCDate(date.getUTCDate() + i);

    const dateKey = date.toISOString().slice(0, 10);
    trendMap.set(dateKey, 0);
  }

  for (const registration of registrationsLast30Days) {
    const dateKey = registration.createdAt.toISOString().slice(0, 10);

    if (trendMap.has(dateKey)) {
      trendMap.set(dateKey, trendMap.get(dateKey) + 1);
    }
  }

  const registrationTrend = Array.from(
    trendMap,
    ([date, count]) => ({ date, count })
  );

  const ticketPerformance = tickets.map((ticket) => ({
    ...ticket,
    availableQuantity: Math.max(
      ticket.quantity - ticket.soldCount,
      0
    ),
  }));

  return {
    event,
    stats: {
      confirmedRegistrations: confirmedCount,
      cancelledRegistrations: cancelledCount,
      totalTicketCategories: tickets.length,
      registrationCapacity: event.maxRegistrations,
      remainingCapacity:
        event.maxRegistrations === null
          ? null
          : Math.max(
              event.maxRegistrations - event.registrationsCount,
              0
            ),
    },
    ticketPerformance,
    registrationTrend,
    recentRegistrations,
  };
};
