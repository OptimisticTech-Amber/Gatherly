import prisma from "../config/database.js"

const optionTypes = ["DROPDOWN", "RADIO", "CHECKBOX"];

export const findOwnedEvent = async (organizationId, eventId) => {
  const event = await prisma.event.findFirst({
    where: {
      id: eventId,
      organizationId,
    },
    select: { id: true },
  });

  if (!event) {
    const error = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  return event;
}

export const validateOptions = (type, options) => {
  if (optionTypes.includes(type) && (!options || options.length === 0)) {
    const error = new Error(
      "At least one option is required for this field type"
    );
    error.statusCode = 400;
    throw error;
  }

  if (!optionTypes.includes(type) && options !== undefined) {
    const error = new Error("This field type does not support options");
    error.statusCode = 400;
    throw error;
  }
}

export const getFields = async (organizationId, eventId) => {
  await findOwnedEvent(organizationId, eventId);

  return prisma.registrationField.findMany({
    where: {
      eventId,
      isActive: true,
    },
    orderBy: { position: "asc" },
  });
}

export const createField = async (organizationId, eventId, data) => {
  await findOwnedEvent(organizationId, eventId);

  validateOptions(data.type, data.options);

  const existingField = await prisma.registrationField.findUnique({
    where: {
      eventId_name: {
        eventId,
        name: data.name,
      },
    },
  });

  if (existingField) {
    const error = new Error("A field with this name already exists");
    error.statusCode = 409;
    throw error;
  }

  return prisma.registrationField.create({
    data: {
      ...data,
      eventId,
    },
  });
}

export const updateField = async (
  organizationId,
  eventId,
  fieldId,
  data
)=> {
  await findOwnedEvent(organizationId, eventId);

  const field = await prisma.registrationField.findFirst({
    where: {
      id: fieldId,
      eventId,
      isActive: true,
    },
  });

  if (!field) {
    const error = new Error("Registration field not found");
    error.statusCode = 404;
    throw error;
  }

  const nextType = data.type ?? field.type;
  const nextOptions =
    data.options !== undefined ? data.options : field.options;

  validateOptions(nextType, nextOptions);

  if (data.name && data.name !== field.name) {
    const duplicate = await prisma.registrationField.findUnique({
      where: {
        eventId_name: {
          eventId,
          name: data.name,
        },
      },
    });

    if (duplicate) {
      const error = new Error("A field with this name already exists");
      error.statusCode = 409;
      throw error;
    }
  }

  return prisma.registrationField.update({
    where: { id: fieldId },
    data,
  });
}

export const deleteField = async (
  organizationId,
  eventId,
  fieldId
) => {
  await findOwnedEvent(organizationId, eventId);

  const field = await prisma.registrationField.findFirst({
    where: {
      id: fieldId,
      eventId,
      isActive: true,
    },
  });

  if (!field) {
    const error = new Error("Registration field not found");
    error.statusCode = 404;
    throw error;
  }

  // Keep the field record if registrations already contain answers.
  // This preserves the RegistrationAnswer relationship.
  return prisma.registrationField.update({
    where: { id: fieldId },
    data: { isActive: false },
  });
}

export const reorderFields = async (
  organizationId,
  eventId,
  fields
) => {
  await findOwnedEvent(organizationId, eventId);

  const ids = fields.map((field) => field.id);

  if (new Set(ids).size !== ids.length) {
    const error = new Error("Duplicate field IDs are not allowed");
    error.statusCode = 400;
    throw error;
  }

  const existingFields = await prisma.registrationField.findMany({
    where: {
      eventId,
      isActive: true,
      id: { in: ids },
    },
    select: { id: true },
  });

  if (existingFields.length !== ids.length) {
    const error = new Error(
      "One or more fields do not belong to this event"
    );
    error.statusCode = 400;
    throw error;
  }

  await prisma.$transaction(
    fields.map((field) =>
      prisma.registrationField.update({
        where: { id: field.id },
        data: { position: field.position },
      })
    )
  );

  return getFields(organizationId, eventId);
}