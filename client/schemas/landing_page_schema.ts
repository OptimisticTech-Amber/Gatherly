
import { z } from "zod";

export const landingPageSchema = z.object({
  template: z.enum(["modern", "minimal", "conference"]),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Enter a valid hex color"),
  backgroundColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Enter a valid hex color"),
  fontFamily: z.enum([
    "Inter",
    "Roboto",
    "Poppins",
    "Montserrat",
    "Open Sans",
  ]),
});

export const sectionSchema = z.object({
  type: z.enum([
    "HERO",
    "ABOUT",
    "SCHEDULE",
    "SPEAKERS",
    "SPONSORS",
    "VENUE",
    "FAQS",
    "CONTACT",
  ]),
  title: z.string().trim().min(2, "Title is required").max(150),
  description: z.string().trim().max(2000).optional(),
  details: z.string().trim().max(2000).optional(),
});

export type LandingPageFormValues = z.infer<typeof landingPageSchema>;
export type SectionFormValues = z.infer<typeof sectionSchema>;
