
import {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  publishEvent,
  closeRegistrations,
  reopenRegistrations,
  deleteEvent,
} from "./event_services.js";

import {
  createEventSchema,
  updateEventSchema,
} from "./event_validation.js";

// CREATE
export const createEventController = async(req, res)=> {
  const validation = createEventSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  const event = await createEvent(
    req.user.organizationId,
    validation.data
  );

  return res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: { event },
  });
}

// GET ALL
export const  getEventsController= async(req, res) =>{
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);

  if (
    !Number.isInteger(page) ||
    !Number.isInteger(limit) ||
    page < 1 ||
    limit < 1 ||
    limit > 100
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid pagination parameters",
    });
  }

  const result = await getEvents(
    req.user.organizationId,
    {
      status: req.query.status,
      search: req.query.search,
      page,
      limit,
    }
  );

  return res.status(200).json({
    success: true,
    data: result,
  });
}

// GET SINGLE
export const  getEventController= async (req, res)=> {
  const event = await getEventById(
    req.user.organizationId,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    data: { event },
  });
}

// UPDATE
export const  updateEventController = async (req, res) =>{
  const validation = updateEventSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  if (Object.keys(validation.data).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Provide at least one field to update",
    });
  }

  const event = await updateEvent(
    req.user.organizationId,
    req.params.id,
    validation.data
  );

  return res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: { event },
  });
}

// PUBLISH
export const  publishEventController = async(req, res) =>{
  const event = await publishEvent(
    req.user.organizationId,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    message: "Event published successfully",
    data: { event },
  });
}

// CLOSE REGISTRATIONS
export const  closeRegistrationsController = async(req, res) =>{
  const event = await closeRegistrations(
    req.user.organizationId,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    message: "Registrations closed successfully",
    data: { event },
  });
}

// REOPEN REGISTRATIONS
export const reopenRegistrationsController = async(req, res)=> {
  const event = await reopenRegistrations(
    req.user.organizationId,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    message: "Registrations reopened successfully",
    data: { event },
  });
}

// DELETE
export const deleteEventController= async(req, res) =>{
  await deleteEvent(
    req.user.organizationId,
    req.params.id
  );

  return res.status(200).json({
    success: true,
    message: "Event deleted successfully",
  });
}
