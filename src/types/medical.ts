export type Severity = "LOW" | "MODERATE" | "HIGH" | "EMERGENCY";

export interface SymptomCheckInput {
  symptoms: string;
}

export interface SymptomCheckResult {
  message: string;
  severity: Severity;
  requiresImmediate: boolean;
  triggeredByRule?: string;
}
