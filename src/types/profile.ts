export type Gender = "female" | "male" | "other" | "prefer_not_to_say";
export type AllergySeverity = "mild" | "moderate" | "severe";

export interface Profile {
  id: string;
  userId: string;
  fullName: string;
  age: number | null;
  gender: Gender | null;
  bloodGroup: string | null;
  weightKg: number | null;
  heightCm: number | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  profileComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Medication {
  id: string;
  userId: string;
  medicationName: string;
  dosage: string | null;
  frequency: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Allergy {
  id: string;
  userId: string;
  allergen: string;
  severity: AllergySeverity;
  reaction: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChronicCondition {
  id: string;
  userId: string;
  conditionName: string;
  diagnosedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}
