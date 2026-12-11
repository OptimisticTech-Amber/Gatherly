import { z } from "zod";

const fieldTypes = [
  "TEXT",
  "TEXTAREA",
  "EMAIL",
  "PHONE",
  "NUMBER",
  "DROPDOWN",
  "RADIO",
  "CHECKBOX",
  "DATE",
];

const optionTypes = ["DROPDOWN", "RADIO", "CHECKBOX"];

const optionsSchema = z
  .array(z.string().trim().min(1).max(100))
  .min(1, "At least one option is required")
  .max(50, "You can add up to 50 options")
  .refine(
    (options) =>
      new Set(options.map((option) => option.toLowerCase())).size ===
      options.length,
    "Options must be unique"
  );

const baseFieldSchema = z.object({
  label: z.string().trim().min(1).max(100),
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(
      /^[a-z][a-z0-9_]*$/,
      "Name must start with a lowercase letter and contain only lowercase letters, numbers, and underscores"
    ),
  type: z.enum(fieldTypes),
  required: z.boolean().default(false),
  options: optionsSchema.optional(),
  position: z.number().int().min(0),
});

export const createFieldSchema = baseFieldSchema.superRefine(
  (data, ctx) => {
    if (optionTypes.includes(data.type) && !data.options) {
      ctx.addIssue({
        code: "custom",
        path: ["options"],
        message: "Options are required for dropdown, radio, and checkbox fields",
      });
    }

    if (!optionTypes.includes(data.type) && data.options) {
      ctx.addIssue({
        code: "custom",
        path: ["options"],
        message: "Options are only allowed for dropdown, radio, and checkbox fields",
      });
    }
  }
);

export const updateFieldSchema = baseFieldSchema
  .partial()
  .superRefine((data, ctx) => {
    if (
      data.type &&
      optionTypes.includes(data.type) &&
      data.options === undefined
    ) {
      // The service checks existing options when the field type changes.
      return;
    }

    if (
      data.type &&
      !optionTypes.includes(data.type) &&
      data.options !== undefined
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["options"],
        message: "Options are only allowed for dropdown, radio, and checkbox fields",
      });
    }
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const reorderFieldsSchema = z.object({
  fields: z
    .array(
      z.object({
        id: z.string().uuid(),
        position: z.number().int().min(0),
      })
    )
    .min(1),
});