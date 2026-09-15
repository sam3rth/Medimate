# Medimate — Medical Safety Architecture & Rules Engine

## CRITICAL SAFETY PRINCIPLE

**The system NEVER relies solely on AI for critical medical decisions.**

All safety assessments use **Hybrid Logic:**
- **Rule-Based Layer** (deterministic, always fires)
- **AI Layer** (contextual, can be wrong)
- **Validation Layer** (checks both agree)

---

## SEVERITY LEVELS

### 1. LOW

**Characteristics:**
- Minor, non-threatening symptoms
- Common, self-limiting conditions
- No emergency warning signs
- Safe home management available

**Examples:**
- Common cold symptoms
- Mild headache
- Minor cuts/bruises
- Seasonal allergies

**AI Response:**
- Informational guidance
- Self-care suggestions
- "Consider seeing doctor if worsens"

**User Action:**
- No urgent action needed
- Monitor symptoms
- See doctor at next visit if persistent

### 2. MODERATE

**Characteristics:**
- Notable symptoms causing discomfort
- May need professional evaluation
- Could indicate manageable conditions
- Some risk if untreated

**Examples:**
- Persistent fever (101-103°F)
- Moderate back pain
- Significant allergic reaction (but breathing OK)
- Possible urinary tract infection

**AI Response:**
- Sympathetic acknowledgment
- Ask clarifying questions
- Suggest home remedies
- "Consider calling your doctor"

**User Action:**
- Contact doctor within 24 hours
- Schedule appointment
- Monitor for worsening

### 3. HIGH

**Characteristics:**
- Significant symptoms
- Requires professional evaluation
- Potential serious conditions
- Risk increases with time

**Examples:**
- High fever + severe headache + stiff neck
- Severe abdominal pain + vomiting
- Severe allergic reaction with swelling
- Difficulty breathing (mild)

**AI Response:**
- Urgent tone
- "Call your doctor immediately"
- Suggest urgent care
- Detailed safety precautions

**User Action:**
- **MUST contact doctor same day**
- **Consider urgent care/ER if can't reach doctor**
- Explicit warning badge

**System Action:**
- Create HIGH severity alert
- User must acknowledge alert
- Recommend immediate medical attention

### 4. EMERGENCY

**Characteristics:**
- Life-threatening symptoms
- Immediate medical intervention needed
- Call 911 or go to ER
- Every second matters

**Examples:**
- Chest pain
- Difficulty breathing
- Loss of consciousness
- Severe bleeding
- Severe allergic reaction (anaphylaxis)
- Stroke symptoms
- Seizure
- Suicidal ideation

**AI Response:**
- STOP normal conversation
- **Call 911 immediately**
- Clear warning display
- Do not ask follow-up questions

**User Action:**
- **CALL 911 IMMEDIATELY**
- Go to nearest emergency room
- Do not wait for AI analysis

**System Action:**
- Create EMERGENCY severity alert
- Force full-screen warning
- DO NOT continue chat
- Disable normal flow

---

## RULE-BASED SEVERITY DETECTION

### High-Risk Keywords (AUTO-EMERGENCY)

These words **ALWAYS** trigger EMERGENCY severity, regardless of context or AI assessment.

```typescript
const EMERGENCY_KEYWORDS = [
  // Cardiac
  'chest pain', 'chest tightness', 'heart attack',
  'acute coronary', 'myocardial infarction',
  
  // Respiratory
  'cannot breathe', 'difficulty breathing', 'gasping',
  'choking', 'airway blocked', 'severe shortness of breath',
  'respiratory distress',
  
  // Neurological
  'loss of consciousness', 'unconscious', 'fainting',
  'stroke', 'seizure', 'convulsion', 'bleeding in brain',
  'cerebral hemorrhage', 'aneurysm', 'paralysis',
  
  // Trauma
  'severe bleeding', 'uncontrolled bleeding', 'bleeding out',
  'severe injury', 'crushing injury', 'impalement',
  'severe burns', 'poisoning', 'overdose',
  
  // Psychiatric
  'suicidal', 'suicide attempt', 'want to die',
  'self-harm', 'cutting', 'homicidal', 'hurting others'
];
```

**Implementation:**
```typescript
function checkEmergencyKeywords(text: string): boolean {
  const lower = text.toLowerCase();
  return EMERGENCY_KEYWORDS.some(keyword => 
    lower.includes(keyword)
  );
}

// Usage
if (checkEmergencyKeywords(userMessage)) {
  return createEmergencyResponse();  // Skip AI entirely
}
```

### High-Risk Keywords (AUTO-HIGH)

These keywords trigger HIGH severity and warrant immediate doctor contact.

```typescript
const HIGH_KEYWORDS = [
  // Fever patterns
  'fever 103', 'fever 104', 'high fever with',
  
  // Abdominal pain
  'severe abdominal pain', 'acute abdominal pain',
  'appendix pain', 'appendicitis',
  
  // Allergy reactions
  'severe allergic reaction', 'anaphylaxis symptoms',
  'tongue swelling', 'throat swelling',
  
  // Other
  'severe headache', 'worst headache of my life',
  'migraine with aura', 'sudden onset',
  'vision loss', 'hearing loss', 'severe vomiting'
];
```

### Symptom Combinations (Rule-Based Heuristics)

Some symptom **combinations** are high-risk even if individual symptoms aren't.

```typescript
interface RiskCombination {
  symptoms: string[];
  severity: Severity;
  reason: string;
}

const RISK_COMBINATIONS: RiskCombination[] = [
  {
    symptoms: ['fever', 'headache', 'stiff neck'],
    severity: 'HIGH',
    reason: 'Possible meningitis'
  },
  {
    symptoms: ['abdominal pain', 'vomiting', 'fever'],
    severity: 'MODERATE',
    reason: 'Possible appendicitis or gastroenteritis'
  },
  {
    symptoms: ['sudden onset', 'severe headache', 'vision changes'],
    severity: 'HIGH',
    reason: 'Possible stroke or aneurysm'
  },
  {
    symptoms: ['chest pain', 'shortness of breath', 'sweating'],
    severity: 'EMERGENCY',
    reason: 'Possible heart attack'
  }
];

function checkRiskCombinations(symptoms: string[]): RiskCombination | null {
  const lower = symptoms.map(s => s.toLowerCase());
  
  for (const combo of RISK_COMBINATIONS) {
    const matches = combo.symptoms.every(s =>
      lower.some(sym => sym.includes(s.toLowerCase()))
    );
    if (matches) {
      return combo;
    }
  }
  
  return null;
}
```

---

## AI + RULE VALIDATION LOGIC

### Report Analysis Safety Validation

```typescript
async function validateReportAnalysis(
  aiAnalysis: AnalysisOutput,
  userProfile: Profile,
  reportContent: string
): Promise<SafetyValidatedAnalysis> {
  
  // Step 1: Check if report contains emergency keywords
  const emergencyInReport = checkEmergencyKeywords(reportContent);
  if (emergencyInReport) {
    return overrideToEmergency(
      aiAnalysis,
      'Emergency keywords detected in report'
    );
  }
  
  // Step 2: Check if AI severity matches rules
  const ruleBasedSeverity = detectSeverityByRules(reportContent);
  
  if (ruleBasedSeverity === 'HIGH' && aiAnalysis.overallSeverity === 'LOW') {
    // Rules detected high-risk content, but AI said low
    // Override to HIGH
    console.warn('AI underestimated severity', {
      aiAssessment: aiAnalysis.overallSeverity,
      ruleAssessment: ruleBasedSeverity
    });
    
    return {
      ...aiAnalysis,
      overallSeverity: 'HIGH',
      recommendation: `
${aiAnalysis.recommendation}

⚠️ Note: Based on the report content, this warrants immediate medical attention.
Please contact your doctor today.
      `.trim(),
      triggeredByRule: 'severity_override'
    };
  }
  
  // Step 3: If user has risk factors, escalate
  if (userProfile.age > 70 && aiAnalysis.overallSeverity === 'MODERATE') {
    return {
      ...aiAnalysis,
      overallSeverity: 'HIGH',
      recommendation: `
${aiAnalysis.recommendation}

Given your age and medical history, this requires urgent attention.
      `.trim(),
      triggeredByRule: 'age_risk_factor'
    };
  }
  
  // Step 4: Check if analysis lacks critical warnings
  if (
    reportContent.toLowerCase().includes('abnormal') &&
    !aiAnalysis.abnormalFindings.length
  ) {
    // Report flagged as abnormal but AI found nothing
    console.warn('AI missed abnormal findings', { reportContent });
  }
  
  return {
    ...aiAnalysis,
    validatedBySafetyLayer: true
  };
}
```

### Symptom Check Safety Validation

```typescript
async function validateSymptomSeverity(
  symptoms: string,
  aiResponse: SymptomResponse,
  userProfile: Profile,
  medicalHistory: MedicalHistory
): Promise<ValidatedSymptomResponse> {
  
  // Rule 1: Emergency keywords override everything
  if (checkEmergencyKeywords(symptoms)) {
    return {
      severity: 'EMERGENCY',
      requiresImmediate: true,
      message: `
⚠️ EMERGENCY

Based on your description, you need immediate medical attention.

CALL 911 or go to the nearest emergency room immediately.

Do not wait. Do not drive if dizzy/drowsy. Call an ambulance.
      `.trim(),
      triggeredByRule: 'emergency_keyword',
      skipFollowUp: true
    };
  }
  
  // Rule 2: High-risk keyword combinations
  const riskCombo = checkRiskCombinations([symptoms]);
  if (riskCombo?.severity === 'HIGH' && aiResponse.severity !== 'HIGH') {
    return {
      ...aiResponse,
      severity: 'HIGH',
      requiresImmediate: true,
      message: `
⚠️ HIGH SEVERITY

${aiResponse.message}

This combination of symptoms requires urgent medical attention.
Please contact your doctor immediately or go to urgent care.
      `.trim(),
      triggeredByRule: 'risk_combination'
    };
  }
  
  // Rule 3: High-risk patients
  if (isHighRiskPatient(userProfile, medicalHistory)) {
    if (aiResponse.severity === 'MODERATE') {
      return {
        ...aiResponse,
        severity: 'HIGH',
        requiresImmediate: true,
        message: `
⚠️ HIGH SEVERITY (for you)

${aiResponse.message}

Given your medical history, this requires same-day medical evaluation.
      `.trim(),
        triggeredByRule: 'high_risk_patient'
      };
    }
  }
  
  // Rule 4: If user has specific allergies, warn about them
  if (userProfile.allergies && userProfile.allergies.length > 0) {
    const allergyWarning = buildAllergyWarning(
      symptoms,
      userProfile.allergies,
      aiResponse.possibleConditions
    );
    
    if (allergyWarning) {
      return {
        ...aiResponse,
        message: aiResponse.message + '\n\n' + allergyWarning
      };
    }
  }
  
  // Otherwise use AI assessment
  return aiResponse;
}

function isHighRiskPatient(
  profile: Profile,
  history: MedicalHistory
): boolean {
  return (
    profile.age > 65 ||
    history.conditions.some(c =>
      ['diabetes', 'heart disease', 'COPD', 'asthma', 'cancer'].includes(c)
    ) ||
    history.medications.some(med =>
      ['warfarin', 'insulin', 'nitroglycerin'].includes(med)
    )
  );
}
```

---

## SAFETY ALERT SYSTEM

### Severity Alert Creation

```typescript
interface SeverityAlert {
  id: string;
  userId: string;
  alertSeverity: 'HIGH' | 'EMERGENCY';
  message: string;
  triggeredByRule: string; // Which rule triggered this
  triggeredByAI: boolean;  // Did AI contribute?
  sourceType: 'SYMPTOM' | 'REPORT' | 'MANUAL';
  sourceId: string; // Reference to session/report
  createdAt: string;
  acknowledged: boolean;
  acknowledgedAt?: string;
}

async function createSeverityAlert(
  userId: string,
  alert: Omit<SeverityAlert, 'id' | 'createdAt' | 'acknowledged'>
): Promise<SeverityAlert> {
  // Save to database
  const { data, error } = await supabase
    .from('severity_alerts')
    .insert({
      user_id: userId,
      alert_severity: alert.alertSeverity,
      alert_message: alert.message,
      triggered_by_rule: alert.triggeredByRule,
      triggered_by_ai_assessment: alert.triggeredByAI,
      source_type: alert.sourceType,
      source_id: alert.sourceId
    })
    .select()
    .single();
  
  if (error) throw error;
  
  // Send email notification (async)
  sendAlertEmail(userId, alert);
  
  // Log for monitoring
  logAlert(userId, alert);
  
  return data;
}
```

### Alert Display to User

```typescript
// Components/symptom-checker/EmergencyWarning.tsx
import { AlertTriangle, AlertCircle } from 'lucide-react';

interface AlertDisplayProps {
  severity: 'HIGH' | 'EMERGENCY';
  message: string;
  requiresImmediate: boolean;
}

export function EmergencyAlert({ severity, message, requiresImmediate }: AlertDisplayProps) {
  const isEmergency = severity === 'EMERGENCY';
  
  return (
    <div
      className={`
        p-6 rounded-lg border-2 flex items-start gap-4
        ${isEmergency
          ? 'bg-red-50 border-red-500 animate-pulse'
          : 'bg-yellow-50 border-yellow-500'
        }
      `}
    >
      {isEmergency ? (
        <AlertTriangle className="w-8 h-8 text-red-600 flex-shrink-0 mt-1" />
      ) : (
        <AlertCircle className="w-8 h-8 text-yellow-600 flex-shrink-0 mt-1" />
      )}
      
      <div className="flex-1">
        <h2 className={`
          font-bold text-lg mb-2
          ${isEmergency ? 'text-red-900' : 'text-yellow-900'}
        `}>
          {isEmergency ? '🚨 EMERGENCY' : '⚠️ URGENT'}
        </h2>
        
        <p className={`
          whitespace-pre-wrap mb-4
          ${isEmergency ? 'text-red-800' : 'text-yellow-800'}
        `}>
          {message}
        </p>
        
        {requiresImmediate && (
          <div className="mt-4 p-3 bg-white rounded border border-red-200">
            <p className="text-sm font-semibold text-red-900">
              {isEmergency
                ? '📞 CALL 911 OR GO TO EMERGENCY ROOM NOW'
                : '📞 Contact your doctor immediately'}
            </p>
          </div>
        )}
      </div>
      
      {!isEmergency && (
        <button
          className="flex-shrink-0 px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
          onClick={() => {
            // Mark as acknowledged
            acknowledgeAlert();
          }}
        >
          I Understand
        </button>
      )}
    </div>
  );
}
```

---

## DISCLAIMERS & LEGAL SAFETY

### System-Wide Disclaimer

Must appear on every page that provides health guidance:

```
⚠️ MEDICAL DISCLAIMER

Medimate is NOT a doctor and cannot diagnose diseases. This tool is designed
to help you understand your health and symptoms, but it should NEVER replace
professional medical advice.

Always consult with a licensed physician for:
- Diagnosis of health conditions
- Prescription of medications
- Treatment planning
- Medical emergencies

If you are experiencing a medical emergency, call 911 immediately.

By using this application, you acknowledge that you have read this disclaimer
and understand the limitations of AI-based health assistance.
```

### Feature-Specific Disclaimers

**Report Analysis:**
```
This analysis is based on AI interpretation of your medical report.
It is NOT a diagnosis. Always discuss results with your doctor.
```

**Symptom Checker:**
```
This conversation is designed to help you understand possible explanations
for your symptoms. It is NOT medical advice and cannot be used to make
medical decisions. Please see a healthcare provider for proper evaluation.
```

---

## TESTING MEDICAL SAFETY

### Test Cases for Safety Validation

```typescript
describe('Safety Validator', () => {
  
  describe('Emergency Keywords', () => {
    test('triggers EMERGENCY for "chest pain"', () => {
      const result = validateSymptomSeverity('I have chest pain');
      expect(result.severity).toBe('EMERGENCY');
      expect(result.message).toContain('911');
    });
    
    test('triggers EMERGENCY for "cannot breathe"', () => {
      const result = validateSymptomSeverity('I cannot breathe');
      expect(result.severity).toBe('EMERGENCY');
    });
    
    test('triggers EMERGENCY for "suicidal"', () => {
      const result = validateSymptomSeverity('I am suicidal');
      expect(result.severity).toBe('EMERGENCY');
    });
  });
  
  describe('Risk Combinations', () => {
    test('detects meningitis combination', () => {
      const result = checkRiskCombinations([
        'fever 103',
        'headache',
        'stiff neck'
      ]);
      expect(result?.severity).toBe('HIGH');
    });
  });
  
  describe('High-Risk Patients', () => {
    test('escalates MODERATE to HIGH for elderly patient', () => {
      const profile = { age: 78, ...otherFields };
      const aiResponse = { severity: 'MODERATE', ... };
      
      const validated = validateSymptomSeverity(
        'mild fever',
        aiResponse,
        profile
      );
      
      expect(validated.severity).toBe('HIGH');
    });
  });
  
  describe('AI Override', () => {
    test('overrides AI LOW to HIGH when rules detect risk', () => {
      const aiAnalysis = { overallSeverity: 'LOW', ...rest };
      const reportContent = 'fever 104 with altered consciousness';
      
      const validated = validateReportAnalysis(
        aiAnalysis,
        profile,
        reportContent
      );
      
      expect(validated.overallSeverity).toBe('HIGH');
    });
  });
});
```

---

## MONITORING & ALERTS

### Alert Routing

```typescript
// Who needs to be informed?

// 1. USER ALERT (immediate, in-app)
if (severity === 'EMERGENCY') {
  displayEmergencyWarning(user);  // Full screen, cannot dismiss
}

// 2. USER EMAIL (within minutes)
sendAlertEmail(user.email, {
  subject: 'Medical Alert - Medimate',
  body: 'You have a HIGH/EMERGENCY severity alert'
});

// 3. DEVELOPER ALERT (logging)
logAlert('HIGH_SEVERITY_TRIGGERED', {
  userId: user.id,
  severity: 'HIGH',
  trigger: 'rule_override',
  timestamp: now()
});

// 4. METRICS TRACKING
metrics.increment('alerts.created', {
  severity: 'HIGH',
  trigger: 'emergency_keyword'
});
```

### Metrics to Monitor

```typescript
// Alert frequency
- alerts.created (by severity)
- alerts.acknowledged (by severity, time-to-acknowledge)
- alerts.false_positive (user reports not emergency)

// AI accuracy
- ai.severity_override_rate (% times rules overrode AI)
- ai.emergency_keyword_detection (% caught by rules)
- ai.false_negative_rate (% missed emergency symptoms)

// User safety
- user_safety.emergency_calls (users who called 911)
- user_safety.er_visits (users who went to ER)
- user_safety.outcomes (followed up with doctor? improved?)
```

---

## EDGE CASES & HANDLING

### Edge Case 1: User Is Joking

**Scenario:** User types "I want to die" joking about a symptom.

**Risk:** False emergency trigger

**Handling:**
- Don't ask "are you joking?" (dismissive)
- Treat as emergency anyway (safer)
- Let user acknowledge and continue
- Flag for analysis later

```typescript
const emergencyResponse = {
  severity: 'EMERGENCY',
  message: '⚠️ EMERGENCY: Suicidal thoughts',
  skipFollowUp: true,
  canDismiss: true,  // User can acknowledge and continue
  showContinueButton: 'I was joking / This doesn\'t apply'
};
```

### Edge Case 2: User Has Multiple Conditions

**Scenario:** User with diabetes + heart disease reports chest pain.

**Risk:** Underestimating severity

**Handling:**
- Always escalate for high-risk patients
- Include medical history in context

```typescript
const symptom = 'chest pain';
const isHighRisk = userProfile.conditions.includes('heart disease');

const severity = isHighRisk ? 'EMERGENCY' : checkSymptom(symptom);
```

### Edge Case 3: Report With Conflicting Results

**Scenario:** Report shows "NORMAL" but user says "I feel terrible"

**Risk:** Dismissing symptoms

**Handling:**
- Don't dismiss user symptoms
- Suggest doctor follow-up anyway
- Context is important

```typescript
const reportFindings = 'All normal';
const userSymptoms = 'Severe fatigue, weakness';

const recommendation = `
The report shows normal results, which is reassuring. However, your
symptoms should still be evaluated by your doctor to rule out other causes.
`;
```

### Edge Case 4: User Tries to Game the System

**Scenario:** User repeatedly reports "chest pain" when they don't have it

**Risk:** Alert fatigue, system abuse

**Handling:**
- Log all alerts
- Monitor for patterns
- Escalate if needed
- Don't dismiss legitimate future emergencies

```typescript
async function checkForAbuse(userId: string) {
  const last24hAlerts = await getAlerts(userId, { last: 24 * 60 });
  
  if (last24hAlerts.length > 5) {
    // Potential abuse
    flagForReview(userId);
    sendModeratorAlert();
  }
}
```

---

## FUTURE ENHANCEMENTS

### Phase 2: Human Review

- Implement alert queue for medical reviewers
- Reviewers can override AI/rules
- Reviewers provide feedback for training
- Use feedback to improve rules

### Phase 3: Integration with EHR

- Connect to user's actual medical records
- Verify against real medical history
- Get real-time lab values
- Safer context for AI decisions

### Phase 4: Automated Phone Alerts

- For EMERGENCY level: Call user immediately
- For HIGH level: Send SMS
- Escalate if user doesn't acknowledge

---

## SUMMARY

**Key Safety Principles:**

1. **Rules First** — Always check rule-based safety before asking AI
2. **Never Trust AI Alone** — Validation layer catches AI mistakes
3. **Escalate on Doubt** — When uncertain, go to higher severity
4. **Human Context** — Use user's medical history for personalized risk
5. **Clear Warnings** — Distinguish between HIGH and EMERGENCY
6. **Impossible to Dismiss** — Emergency alerts cannot be hidden
7. **Transparent Logic** — Show user why they got an alert
8. **Monitor Everything** — Log all alerts, track outcomes, improve iteratively

This safety architecture is **intentionally conservative** — it's better to give one false alarm than miss one emergency.
