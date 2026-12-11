import { z } from "zod";

export const createRegistrationSchema = z.object({
  ticketCategoryId: z.string().uuid(),

  participantName: z.string().trim().min(2).max(100),

  email: z.string().trim().email().max(150),

  phone: z.string().trim().max(20).optional(),

  answers: z.record(z.unknown()).default({}),
});

export const registrationListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  status: z.enum(["CONFIRMED", "CANCELLED"]).optional(),
  ticketCategoryId: z.string().uuid().optional(),
});

export const registrationParamsSchema = z.object({
  eventId: z.string().uuid(),
  registrationId: z.string().uuid(),
});