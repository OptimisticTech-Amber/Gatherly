
import { z } from "zod";
export const eventSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Event name must be at least 3 characters")
      .max(150),

    description: z.string().trim().min(10, "Please enter a longer description"),

    category: z.string().min(1, "Please select a category"),

    startAt: z.string().min(1, "Start date and time is required"),

    endAt: z.string().min(1, "End date and time is required"),

    mode: z.enum(["ONLINE", "OFFLINE", "HYBRID"]),

    venue: z.string().optional(),

    organizerName: z.string().trim().min(2, "Organizer name is required"),

    contactEmail: z.string().email("Enter a valid email address"),

    contactPhone: z.string().optional(),

    registrationStart: z.string().optional(),

    registrationEnd: z.string().optional(),

    maxRegistrations: z
      .number()
      .int()
      .min(1, "Capacity must be at least 1")
      .optional(),
  })
  .refine((data) => new Date(data.endAt) > new Date(data.startAt), {
    message: "End date must be after start date",
    path: ["endAt"],
  })
  .refine(
    (data) => {
      if (!data.registrationStart || !data.registrationEnd) return true;
      return new Date(data.registrationEnd) > new Date(data.registrationStart);
    },
    {
      message: "Registration end must be after registration start",
      path: ["registrationEnd"],
    },
  );

export type EventFormValues = z.infer<typeof eventSchema>;