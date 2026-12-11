
import { z } from "zod";
import type { PublicRegistrationField } from "@/types";

export function createRegistrationSchema(
  fields: PublicRegistrationField[]
) {
  const answerShape: Record<string, z.ZodTypeAny> = {};

  for (const field of fields) {
    let validator: z.ZodTypeAny;

    switch (field.type) {
      case "EMAIL":
        validator = z.string().email("Enter a valid email address");
        break;

      case "NUMBER":
        validator = z.string().regex(/^\d+$/, "Enter a valid number");
        break;

      case "PHONE":
        validator = z.string().min(7, "Enter a valid phone number");
        break;

      case "CHECKBOX":
        validator = z.array(z.string());
        break;

      default:
        validator = z.string();
    }

    if (field.required) {
      if (field.type === "CHECKBOX") {
        validator = z.array(z.string()).min(
          1,
          `${field.label} is required`
        );
      } else if (field.type === "EMAIL") {
        validator = z.string().trim().min(
          1,
          `${field.label} is required`
        ).email("Enter a valid email address");
      } else {
        validator = z.string().trim().min(
          1,
          `${field.label} is required`
        );
      }
    } else {
      if (field.type === "CHECKBOX") {
        validator = z.array(z.string()).optional();
      } else if (field.type === "EMAIL") {
        validator = z.union([
          z.literal(""),
          z.string().email("Enter a valid email address"),
        ]).optional();
      } else {
        validator = z.string().optional();
      }
    }

    answerShape[field.name] = validator;
  }

  return z.object({
    participantName: z.string().trim().min(2),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z.string().optional(),
    ticketCategoryId: z.string().min(1, "Please select a ticket"),
    answers: z.object(answerShape),
  });
}
