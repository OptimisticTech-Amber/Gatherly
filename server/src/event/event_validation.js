import { z } from "zod";

const eventFields = {
  name: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(5000),
  category: z.string().trim().max(100).optional(),

  startAt: z.coerce.date(),
  endAt: z.coerce.date(),

  mode: z.enum(["ONLINE", "OFFLINE", "HYBRID"]).default("OFFLINE"),
  venue: z.string().trim().max(300).optional(),

  organizerName: z.string().trim().max(150).optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().trim().max(20).optional(),

  registrationStart: z.coerce.date().optional(),
  registrationEnd: z.coerce.date().optional(),

  maxRegistrations: z.number().int().positive().optional(),
};

export const createEventSchema = z
  .object(eventFields)
  .refine((data) => data.endAt > data.startAt, {
    message: "Event end time must be after start time",
    path: ["endAt"],
  });

export const updateEventSchema = z
  .object({
    name: eventFields.name.optional(),
    description: eventFields.description.optional(),
    category: eventFields.category,
    startAt: eventFields.startAt.optional(),
    endAt: eventFields.endAt.optional(),
    mode: z.enum(["ONLINE", "OFFLINE", "HYBRID"]).optional(),
    venue: eventFields.venue,
    organizerName: eventFields.organizerName,
    contactEmail: eventFields.contactEmail,
    contactPhone: eventFields.contactPhone,
    registrationStart: eventFields.registrationStart.nullable().optional(),
    registrationEnd: eventFields.registrationEnd.nullable().optional(),
    maxRegistrations: eventFields.maxRegistrations.nullable().optional(),
    banner: z.string().url().nullable().optional(),
    logo: z.string().url().nullable().optional(),
  })
  .refine(
    (data) => {
      if (data.startAt && data.endAt) {
        return data.endAt > data.startAt;
      }
      return true;
    },
    {
      message: "Event end time must be after start time",
      path: ["endAt"],
    },
  );
