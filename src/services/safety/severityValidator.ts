import type { SymptomCheckResult } from "@/types/medical";
import { detectEmergencyKeyword, detectHighKeyword } from "@/services/safety/keywordDetector";

export function evaluateRuleBasedSeverity(symptoms: string): SymptomCheckResult | null {
  const emergencyMatch = detectEmergencyKeyword(symptoms);
  if (emergencyMatch) {
    return {
      severity: "EMERGENCY",
      requiresImmediate: true,
      triggeredByRule: `emergency_keyword:${emergencyMatch}`,
      message:
        "EMERGENCY: Your symptoms may indicate a life-threatening condition. Call your local emergency number immediately (112 in India, 911 in the US) or go to the nearest emergency room."
    };
  }

  const highMatch = detectHighKeyword(symptoms);
  if (highMatch) {
    return {
      severity: "HIGH",
      requiresImmediate: true,
      triggeredByRule: `high_keyword:${highMatch}`,
      message:
        "HIGH SEVERITY: These symptoms need urgent medical attention today. Contact your doctor now or visit urgent care."
    };
  }

  return null;
}
