import prisma from "../config/database.js";
import * as registrationService from "./registeration_services.js";

import {
    createRegistrationSchema,
  registrationListSchema,
  registrationParamsSchema,
} from "./registeration_validation.js";

export async function createRegistration(req, res) {
  const validation = createRegistrationSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten(),
    });
  }

  const event = await prisma.event.findFirst({
    where: {
      slug: req.params.slug,
      status: "PUBLISHED",
    },
    select: { id: true },
  });

  if (!event) {
    return res.status(404).json({
      success: false,
      message: "Event not found",
    });
  }

  const registration = await registrationService.createRegistration(
    event.id,
    validation.data
  );

  return res.status(201).json({
    success: true,
    message: "Registration completed successfully",
    data: {
      registrationId: registration.registrationId,
      participantName: registration.participantName,
      email: registration.email,
      ticketCategory: registration.ticketCategory.name,
      createdAt: registration.createdAt,
    },
  });
}

export async function getRegistrations(req, res) {
  const validation = registrationListSchema.safeParse(req.query);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid filters",
      errors: validation.error.flatten(),
    });
  }

  const result = await registrationService.getRegistrations(
    req.user.organizationId,
    req.params.eventId,
    validation.data
  );

  return res.status(200).json({
    success: true,
    data: result.registrations,
    pagination: result.pagination,
  });
}

export async function getRegistrationById(req, res) {
  const validation = registrationParamsSchema.safeParse({
    eventId: req.params.eventId,
    registrationId: req.params.registrationId,
  });

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid registration parameters",
    });
  }

  const registration = await registrationService.getRegistrationById(
    req.user.organizationId,
    validation.data.eventId,
    validation.data.registrationId
  );

  return res.status(200).json({
    success: true,
    data: registration,
  });
}

export async function cancelRegistration(req, res) {
  const validation = registrationParamsSchema.safeParse({
    eventId: req.params.eventId,
    registrationId: req.params.registrationId,
  });

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid registration parameters",
    });
  }

  const result = await registrationService.cancelRegistration(
    req.user.organizationId,
    validation.data.eventId,
    validation.data.registrationId
  );

  return res.status(200).json({
    success: true,
    message: "Registration cancelled successfully",
    data: result,
  });
}


const escapeCSV = (value) => {
  let text = String(value ?? "");

  // Prevent spreadsheet formula injection.
  if (/^[\s]*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
};

export async function exportRegistrations(req, res) {
  const registrations =
    await registrationService.getRegistrationsForExport(
      req.user.organizationId,
      req.params.eventId
    );

  const answerFields = [
    ...new Map(
      registrations.flatMap((registration) =>
        registration.answers.map((answer) => [
          answer.field.name,
          answer.field.label,
        ])
      )
    ),
  ];

  const headers = [
    "Registration ID",
    "Participant Name",
    "Email",
    "Phone",
    "Ticket Category",
    "Status",
    "Registered At",
    ...answerFields.map(([, label]) => label),
  ];

  const rows = registrations.map((registration) => {
    const answers = Object.fromEntries(
      registration.answers.map((answer) => [
        answer.field.name,
        Array.isArray(answer.value)
          ? answer.value.join(", ")
          : typeof answer.value === "object" && answer.value !== null
            ? JSON.stringify(answer.value)
            : answer.value,
      ])
    );

    return [
      registration.registrationId,
      registration.participantName,
      registration.email,
      registration.phone,
      registration.ticketCategory.name,
      registration.status,
      registration.createdAt.toISOString(),
      ...answerFields.map(([name]) => answers[name] ?? ""),
    ];
  });

  const csv = [
    headers,
    ...rows,
  ]
    .map((row) => row.map(escapeCSV).join(","))
    .join("\r\n");

  const filename = `gatherly-registrations-${req.params.eventId}.csv`;

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${filename}"`
  );

  return res.status(200).send("\uFEFF" + csv);
}