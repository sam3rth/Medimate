import { z } from "zod";

const emptyStringToNull = z.literal("").transform(() => null);
const optionalNullableString = z.string().trim().min(1).max(160).nullable().optional().or(emptyStringToNull);

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  age: z.number().int().min(0).max(130).nullable().optional(),
  gender: z.enum(["female", "male", "other", "prefer_not_to_say"]).nullable().optional(),
  bloodGroup: optionalNullableString,
  weightKg: z.number().positive().max(500).nullable().optional(),
  heightCm: z.number().positive().max(260).nullable().optional(),
  emergencyContactName: optionalNullableString,
  emergencyContactPhone: optionalNullableString
});

export const medicationCreateSchema = z.object({
  medicationName: z.string().trim().min(1).max(160),
  dosage: optionalNullableString,
  frequency: optionalNullableString,
  notes: z.string().trim().max(500).nullable().optional().or(emptyStringToNull)
});

export const allergyCreateSchema = z.object({
  allergen: z.string().trim().min(1).max(160),
  severity: z.enum(["mild", "moderate", "severe"]).default("moderate"),
  reaction: optionalNullableString,
  notes: z.string().trim().max(500).nullable().optional().or(emptyStringToNull)
});

export const conditionCreateSchema = z.object({
  conditionName: z.string().trim().min(1).max(160),
  diagnosedAt: z.string().date().nullable().optional().or(emptyStringToNull),
  notes: z.string().trim().max(500).nullable().optional().or(emptyStringToNull)
});

export const recordIdSchema = z.string().uuid();

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type MedicationCreateInput = z.infer<typeof medicationCreateSchema>;
export type AllergyCreateInput = z.infer<typeof allergyCreateSchema>;
export type ConditionCreateInput = z.infer<typeof conditionCreateSchema>;
