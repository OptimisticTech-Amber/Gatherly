import { z } from "zod";

const sectionTypes = [
  "HERO",
  "ABOUT",
  "SCHEDULE",
  "SPEAKERS",
  "SPONSORS",
  "FAQ",
  "CONTACT",
  "VENUE",
];

export const updateLandingPageSchema = z
  .object({
    template: z.enum(["modern", "minimal", "conference"]).optional(),
    primaryColor: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/)
      .optional(),
    backgroundColor: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/)
      .optional(),
    fontFamily: z
      .enum(["Inter", "Roboto", "Poppins", "Open Sans", "Montserrat"])
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const createSectionSchema = z.object({
  type: z.enum(sectionTypes),
  title: z.string().min(1).max(200).optional(),
  content: z.record(z.unknown()),
  position: z.number().int().min(0),
  isVisible: z.boolean().optional(),
});

export const updateSectionSchema = z
  .object({
    type: z.enum(sectionTypes).optional(),
    title: z.string().trim().max(200).nullable().optional(),
    content: z.record(z.unknown()).optional(),
    position: z.number().int().min(0).optional(),
    isVisible: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field to update must be provided",
  });

export const reorderSectionsSchema = z
  .object({
    sections: z
      .array(
        z.object({
          id: z.string().uuid(),
          position: z.number().int().min(0),
        }),
      )
      .min(1),
  })
  .refine(
    (data) => {
      const positions = data.sections.map((section) => section.position);
      const uniquePositions = new Set(positions);
      return uniquePositions.size === positions.length;
    },
    {
      message: "Section positions must be unique",
    },
  );
