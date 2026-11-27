const EMERGENCY_KEYWORDS = [
  "chest pain",
  "chest tightness",
  "heart attack",
  "difficulty breathing",
  "cannot breathe",
  "gasping",
  "choking",
  "loss of consciousness",
  "unconscious",
  "fainting",
  "stroke",
  "seizure",
  "convulsion",
  "paralysis",
  "severe bleeding",
  "uncontrolled bleeding",
  "poisoning",
  "overdose",
  "suicidal",
  "want to die",
  "self-harm"
];

const HIGH_KEYWORDS = [
  "severe headache",
  "worst headache of my life",
  "high fever",
  "fever 103",
  "fever 104",
  "severe vomiting",
  "severe abdominal pain",
  "throat swelling",
  "tongue swelling",
  "vision loss",
  "sudden onset"
];

export function detectEmergencyKeyword(text: string): string | null {
  const normalized = text.toLowerCase();
  return EMERGENCY_KEYWORDS.find((keyword) => normalized.includes(keyword)) ?? null;
}

export function detectHighKeyword(text: string): string | null {
  const normalized = text.toLowerCase();
  return HIGH_KEYWORDS.find((keyword) => normalized.includes(keyword)) ?? null;
}
