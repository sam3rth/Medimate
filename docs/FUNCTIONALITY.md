# Medimate Functionality Document

## 1. Product Summary

Medimate is a personal health companion that helps users organize medical information and receive cautious AI-assisted explanations. Its main purpose is to support health understanding while keeping medical safety at the center of the system.

Medimate does not diagnose, prescribe, or replace doctors. It helps users understand information and recognize when professional care may be needed.

## 2. Main Goals

Medimate is intended to:

- Store a user's personal medical context securely.
- Help users understand medical reports.
- Provide safety-first symptom guidance.
- Detect urgent or emergency symptoms through deterministic rules.
- Maintain a personal health timeline.
- Show clear disclaimers and escalation guidance.

## 3. Core Functionalities

### 3.1 Account and Authentication

Users can:

- Create an account.
- Sign in.
- Sign out.
- Access protected pages only after login.

Why this matters:

Medical data is private. Every meaningful health feature must be connected to an authenticated user.

### 3.2 Medical Profile

Users can store:

- Full name
- Age
- Gender
- Blood group
- Weight
- Height
- Emergency contact name
- Emergency contact phone

Why this matters:

The AI and safety system should not evaluate health information without context. Age, physical profile, and emergency contacts are important for safer guidance.

### 3.3 Medications

Users can add and view medications.

Medication information may include:

- Medication name
- Dosage
- Frequency
- Notes

Why this matters:

Medications can change how symptoms or report findings should be interpreted. Future AI prompts should include medication context.

### 3.4 Allergies

Users can add and view allergies.

Allergy information may include:

- Allergen
- Severity
- Reaction
- Notes

Why this matters:

Allergies are safety-critical. The system should be able to warn users when a symptom or recommendation may involve allergy risk.

### 3.5 Chronic Conditions

Users can add and view chronic conditions.

Condition information may include:

- Condition name
- Diagnosed date
- Notes

Why this matters:

Chronic conditions such as diabetes, asthma, heart disease, or COPD can increase medical risk. The safety layer should escalate more carefully for high-risk users.

### 3.6 Symptom Checker

Users can describe symptoms in plain language.

The system will:

- Check emergency keywords first.
- Check high-risk keywords.
- Avoid calling AI when an emergency rule already applies.
- Call Gemini only when rule checks do not immediately escalate.
- Return a severity level.
- Return a cautious guidance message.
- Include a medical disclaimer.

Severity levels:

- LOW: monitor and self-care may be reasonable.
- MODERATE: contact a doctor if persistent or worsening.
- HIGH: contact a doctor same day or seek urgent care.
- EMERGENCY: call emergency services or go to an emergency room immediately.

Examples of emergency triggers:

- Chest pain
- Cannot breathe
- Stroke symptoms
- Seizure
- Severe bleeding
- Overdose
- Suicidal intent

### 3.7 Medical Report Upload

Planned functionality:

Users will upload reports such as:

- PDF files
- JPG images
- PNG images

The system will:

- Validate file type.
- Validate file size.
- Store reports privately.
- Track processing status.
- Extract or read report content where possible.
- Analyze the report using AI.
- Run safety validation over the AI result.
- Show a user-friendly explanation.

### 3.8 Report Analysis

Planned functionality:

For supported reports, Medimate will show:

- Summary
- Normal findings
- Abnormal findings
- Severity level
- Suggested next steps
- Doctor consultation recommendation
- Disclaimer

The system must not present findings as a diagnosis.

### 3.9 Safety Alerts

Planned functionality:

The system will create alerts when serious findings are detected.

Alert types:

- HIGH alert
- EMERGENCY alert

HIGH alerts should push the user toward same-day medical attention.

EMERGENCY alerts should tell the user to call emergency services immediately.

### 3.10 Health Timeline

Planned functionality:

The timeline will show important events, such as:

- Report uploaded
- Report analyzed
- Symptom session started
- Severity alert created
- Medication added
- Allergy added
- Chronic condition added

Why this matters:

Users should be able to see their health activity over time in one organized place.

### 3.11 Dashboard

The dashboard is the user's main protected workspace.

It should eventually show:

- Profile completion status
- Recent reports
- Recent symptom checks
- Active alerts
- Timeline highlights
- Quick actions

### 3.12 Medical Disclaimers

Every health-facing feature must clearly explain:

- Medimate is not a doctor.
- Medimate does not diagnose.
- Users should consult licensed physicians.
- Emergencies require emergency services.

## 4. What Has Been Built So Far

Already implemented:

- Project foundation.
- Git repository initialized locally.
- Auth API foundation.
- Login/signup screens.
- Protected route shell.
- Symptom-check API starter.
- Rule-based emergency/high keyword detection.
- Profile API foundation.
- Medication API foundation.
- Allergy API foundation.
- Chronic condition API foundation.
- Shared API response structure.
- Lint, typecheck, and build configuration.

## 5. What Is Still Planned

Important upcoming functionality:

- Database schema file in the repo.
- Supabase RLS policies.
- Profile form UI.
- Medication/allergy/condition management UI.
- Report upload UI.
- File validation and storage pipeline.
- Gemini report analysis service.
- Severity alert database and UI.
- Timeline database and UI.
- Symptom chat interface.
- Automated safety tests.

## 6. Primary User Flow

1. User visits Medimate.
2. User creates an account or signs in.
3. User completes medical profile.
4. User adds medications, allergies, and chronic conditions.
5. User uploads medical reports or checks symptoms.
6. System applies safety rules first.
7. AI assists only when safe to do so.
8. User receives cautious explanations and escalation guidance.
9. Important activity is stored in the timeline.

## 7. Safety-First Behavior

The most important behavior in Medimate is emergency handling.

If a user enters a dangerous symptom, Medimate should not have a normal AI conversation first. It should immediately guide the user toward emergency care.

This rule is central to the project.

