
import { z } from "zod";

export const ticketSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ticket name must contain at least 2 characters")
    .max(100),

  description: z
    .string()
    .max(500, "Description cannot exceed 500 characters")
    .optional(),

  quantity: z
    .number()
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(100000),
});

export type TicketFormValues = z.infer<typeof ticketSchema>;
