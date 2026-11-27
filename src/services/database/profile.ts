import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Allergy,
  ChronicCondition,
  Medication,
  Profile
} from "@/types/profile";
import type {
  AllergyCreateInput,
  ConditionCreateInput,
  MedicationCreateInput,
  ProfileUpdateInput
} from "@/lib/validators/profile";

type ProfileRow = {
  id: string;
  user_id: string;
  full_name: string;
  age: number | null;
  gender: Profile["gender"];
  blood_group: string | null;
  weight_kg: number | null;
  height_cm: number | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  profile_complete: boolean;
  created_at: string;
  updated_at: string;
};

type MedicationRow = {
  id: string;
  user_id: string;
  medication_name: string;
  dosage: string | null;
  frequency: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type AllergyRow = {
  id: string;
  user_id: string;
  allergen: string;
  severity: Allergy["severity"];
  reaction: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

type ConditionRow = {
  id: string;
  user_id: string;
  condition_name: string;
  diagnosed_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    age: row.age,
    gender: row.gender,
    bloodGroup: row.blood_group,
    weightKg: row.weight_kg,
    heightCm: row.height_cm,
    emergencyContactName: row.emergency_contact_name,
    emergencyContactPhone: row.emergency_contact_phone,
    profileComplete: row.profile_complete,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapMedication(row: MedicationRow): Medication {
  return {
    id: row.id,
    userId: row.user_id,
    medicationName: row.medication_name,
    dosage: row.dosage,
    frequency: row.frequency,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapAllergy(row: AllergyRow): Allergy {
  return {
    id: row.id,
    userId: row.user_id,
    allergen: row.allergen,
    severity: row.severity,
    reaction: row.reaction,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapCondition(row: ConditionRow): ChronicCondition {
  return {
    id: row.id,
    userId: row.user_id,
    conditionName: row.condition_name,
    diagnosedAt: row.diagnosed_at,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function getProfileComplete(data: ProfileUpdateInput) {
  return Boolean(data.fullName && data.age && data.gender);
}

export async function getProfile(client: SupabaseClient, userId: string) {
  const { data, error } = await client.from("profiles").select("*").eq("user_id", userId).maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapProfile(data as ProfileRow) : null;
}

export async function upsertProfile(client: SupabaseClient, userId: string, input: ProfileUpdateInput) {
  const existing = await getProfile(client, userId);
  const payload = {
    user_id: userId,
    full_name: input.fullName ?? existing?.fullName ?? "",
    age: input.age ?? existing?.age ?? null,
    gender: input.gender ?? existing?.gender ?? null,
    blood_group: input.bloodGroup ?? existing?.bloodGroup ?? null,
    weight_kg: input.weightKg ?? existing?.weightKg ?? null,
    height_cm: input.heightCm ?? existing?.heightCm ?? null,
    emergency_contact_name: input.emergencyContactName ?? existing?.emergencyContactName ?? null,
    emergency_contact_phone: input.emergencyContactPhone ?? existing?.emergencyContactPhone ?? null,
    profile_complete: getProfileComplete({
      fullName: input.fullName ?? existing?.fullName,
      age: input.age ?? existing?.age,
      gender: input.gender ?? existing?.gender
    }),
    updated_at: new Date().toISOString()
  };

  const { data, error } = await client.from("profiles").upsert(payload, { onConflict: "user_id" }).select("*").single();

  if (error) {
    throw error;
  }

  return mapProfile(data as ProfileRow);
}

export async function listMedications(client: SupabaseClient, userId: string) {
  const { data, error } = await client.from("medications").select("*").eq("user_id", userId).order("created_at");

  if (error) {
    throw error;
  }

  return ((data ?? []) as MedicationRow[]).map(mapMedication);
}

export async function createMedication(client: SupabaseClient, userId: string, input: MedicationCreateInput) {
  const { data, error } = await client
    .from("medications")
    .insert({
      user_id: userId,
      medication_name: input.medicationName,
      dosage: input.dosage ?? null,
      frequency: input.frequency ?? null,
      notes: input.notes ?? null
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapMedication(data as MedicationRow);
}

export async function listAllergies(client: SupabaseClient, userId: string) {
  const { data, error } = await client.from("allergies").select("*").eq("user_id", userId).order("created_at");

  if (error) {
    throw error;
  }

  return ((data ?? []) as AllergyRow[]).map(mapAllergy);
}

export async function createAllergy(client: SupabaseClient, userId: string, input: AllergyCreateInput) {
  const { data, error } = await client
    .from("allergies")
    .insert({
      user_id: userId,
      allergen: input.allergen,
      severity: input.severity,
      reaction: input.reaction ?? null,
      notes: input.notes ?? null
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapAllergy(data as AllergyRow);
}

export async function listConditions(client: SupabaseClient, userId: string) {
  const { data, error } = await client.from("chronic_conditions").select("*").eq("user_id", userId).order("created_at");

  if (error) {
    throw error;
  }

  return ((data ?? []) as ConditionRow[]).map(mapCondition);
}

export async function createCondition(client: SupabaseClient, userId: string, input: ConditionCreateInput) {
  const { data, error } = await client
    .from("chronic_conditions")
    .insert({
      user_id: userId,
      condition_name: input.conditionName,
      diagnosed_at: input.diagnosedAt ?? null,
      notes: input.notes ?? null
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapCondition(data as ConditionRow);
}
