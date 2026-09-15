# Software Requirements Specification: Medimate

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification defines the functional and non-functional requirements for Medimate, a safety-first AI-powered personal health companion web application.

The document is intended for developers, reviewers, project maintainers, testers, and future contributors. It describes what the system must do, what it must not do, and the safety and privacy expectations that guide implementation.

### 1.2 Product Scope

Medimate helps users manage personal health context, understand medical reports, track symptoms, and receive cautious AI-assisted health guidance. The system is designed to support users, not replace licensed medical professionals.

Medimate is not:

- A doctor replacement
- A diagnostic system
- A prescription service
- A telemedicine platform
- A source of definitive medical advice

### 1.3 Definitions

- AI: Artificial intelligence services used for report interpretation and symptom guidance.
- RLS: Row-Level Security in Supabase/PostgreSQL, used to isolate user data.
- Severity: Safety level assigned to symptoms or report findings: LOW, MODERATE, HIGH, or EMERGENCY.
- Emergency Rule: Deterministic keyword or pattern detection that triggers urgent guidance without waiting for AI.
- Protected Route: Application page or API that requires a signed-in user.

## 2. Overall Description

### 2.1 Product Perspective

Medimate is a web application built with a Next.js frontend and backend API routes. It uses Supabase for authentication, database, and file storage, and Gemini for AI-assisted interpretation. The system follows a modular service-layer architecture with separate modules for safety, AI, database access, file handling, and API validation.

### 2.2 User Classes

Primary user:

- A patient or individual who wants to store health information, upload reports, and understand symptoms safely.

Secondary user:

- A developer or maintainer responsible for extending, testing, and deploying the system.

Future possible users:

- Caregivers
- Medical reviewers
- Admins or support staff

### 2.3 Operating Environment

Medimate shall operate as a browser-based web app. The intended deployment target is Vercel, with Supabase providing hosted backend services.

Development environment:

- Windows local development
- Node.js and npm
- Next.js development server

Production environment:

- Vercel-hosted Next.js app
- Supabase project with PostgreSQL, Auth, and Storage
- Google Gemini API access

### 2.4 Design Constraints

- The system must never rely solely on AI for emergency medical detection.
- Emergency keyword and high-risk rule detection must run before AI.
- User data must be isolated by user identity.
- Medical information must not be logged in plain text.
- API keys and service-role credentials must never be exposed to the browser.
- Health-facing outputs must include medical disclaimer text.

### 2.5 Assumptions and Dependencies

The system depends on:

- Supabase Auth for user identity.
- Supabase PostgreSQL for structured medical data.
- Supabase Storage for uploaded medical reports.
- Gemini API for AI-assisted analysis.
- Vercel or equivalent hosting for deployment.

The system assumes users understand that Medimate provides supportive guidance only and does not provide diagnosis or treatment.

## 3. Functional Requirements

### 3.1 Authentication

FR-1: The system shall allow users to sign up using email, password, and full name.

FR-2: The system shall allow users to log in using email and password.

FR-3: The system shall allow users to log out.

FR-4: The system shall maintain authenticated sessions using secure httpOnly cookies.

FR-5: The system shall restrict dashboard, profile, reports, symptoms, and other protected pages to authenticated users.

FR-6: The system shall provide a session endpoint that indicates whether a user is authenticated.

### 3.2 User Profile and Medical Context

FR-7: The system shall allow users to create or update a personal profile.

FR-8: The profile shall support full name, age, gender, blood group, weight, height, and emergency contact details.

FR-9: The system shall allow users to add and view medications.

FR-10: The system shall allow users to add and view allergies.

FR-11: The system shall allow users to add and view chronic conditions.

FR-12: The system shall use profile and medical context when evaluating symptoms or analyzing reports.

### 3.3 Symptom Checker

FR-13: The system shall allow users to submit symptom descriptions.

FR-14: The system shall check submitted symptoms against emergency keywords before calling AI.

FR-15: The system shall check submitted symptoms against high-risk keywords and combinations.

FR-16: If an emergency keyword is detected, the system shall immediately return an EMERGENCY response and shall not call AI first.

FR-17: The system shall return severity, message, immediate-attention status, and disclaimer text for symptom checks.

FR-18: AI-generated symptom responses shall be parsed and validated before returning to the user.

FR-19: The system shall use cautious language and must not present definitive diagnoses.

### 3.4 Medical Report Management

FR-20: The system shall allow authenticated users to upload medical report files.

FR-21: The system shall validate report file type and size before accepting uploads.

FR-22: The system shall store medical reports in private storage.

FR-23: The system shall track upload, extraction, and analysis status.

FR-24: The system shall analyze supported reports using AI.

FR-25: The system shall validate AI report findings through the safety layer before showing them to the user.

FR-26: The system shall display report summaries, normal findings, abnormal findings, severity, and recommendations.

### 3.5 Safety Alerts

FR-27: The system shall create severity alerts for HIGH and EMERGENCY findings.

FR-28: The system shall show strong warning UI for HIGH severity findings.

FR-29: The system shall show immediate emergency guidance for EMERGENCY severity findings.

FR-30: The system shall allow non-emergency alerts to be acknowledged.

FR-31: The system shall preserve a history of severity alerts.

### 3.6 Timeline

FR-32: The system shall maintain a health timeline containing important events.

FR-33: Timeline events may include report uploads, completed analyses, symptom sessions, and safety alerts.

FR-34: Users shall be able to view timeline history.

### 3.7 Dashboard

FR-35: The system shall provide a dashboard for authenticated users.

FR-36: The dashboard shall summarize profile state, recent reports, recent symptom activity, safety alerts, and next actions.

### 3.8 API Behavior

FR-37: API routes shall validate input using schema validation.

FR-38: API routes shall return consistent JSON responses.

FR-39: API errors shall include an error message, code, status, timestamp, and path where possible.

FR-40: Protected APIs shall authenticate the user before reading or writing user data.

## 4. Non-Functional Requirements

### 4.1 Safety

NFR-1: Emergency rules must run before AI for symptom checks.

NFR-2: If rules and AI disagree, the system shall prefer the higher severity.

NFR-3: The system shall escalate on uncertainty.

NFR-4: Health guidance must include medical disclaimers.

NFR-5: The system must not claim to diagnose diseases.

### 4.2 Security

NFR-6: User data shall be protected by authentication.

NFR-7: Database rows shall be protected by Row-Level Security.

NFR-8: Service-role keys shall only be used on the server.

NFR-9: Secret environment variables shall never be included in client bundles.

NFR-10: Uploaded reports shall be private by default.

### 4.3 Privacy

NFR-11: The system shall avoid logging personal health information.

NFR-12: Users shall only access their own data.

NFR-13: Medical records shall not be publicly accessible.

### 4.4 Reliability

NFR-14: The system shall handle AI failures gracefully.

NFR-15: The system shall return safe fallback messages when AI evaluation fails.

NFR-16: The system shall validate external AI output before use.

### 4.5 Maintainability

NFR-17: Business logic shall be kept in service modules, not scattered inside UI components.

NFR-18: Validation schemas shall be reusable across API routes.

NFR-19: Code shall use TypeScript strict mode.

NFR-20: The project shall pass linting, type checking, and production build checks before delivery.

### 4.6 Performance

NFR-21: The application shall load core pages quickly.

NFR-22: AI and report processing may be asynchronous where needed.

NFR-23: Database queries shall use indexed user identifiers for user-specific data.

## 5. External Interface Requirements

### 5.1 User Interface

The UI shall include:

- Landing page
- Login page
- Signup page
- Protected dashboard
- Profile management
- Report management
- Symptom checker
- Timeline
- Safety alert displays

### 5.2 API Interface

Initial and planned API groups:

- `/api/auth/*`
- `/api/profile/*`
- `/api/reports/*`
- `/api/ai/*`
- `/api/timeline/*`
- `/api/health/*`

### 5.3 Database Interface

The database shall include tables for:

- profiles
- medications
- allergies
- chronic_conditions
- medical_reports
- report_analyses
- symptom_sessions
- symptom_messages
- severity_alerts
- timeline_events
- ai_logs

### 5.4 AI Interface

The system shall call Gemini for AI-assisted:

- Symptom evaluation when rule checks do not immediately escalate.
- Medical report interpretation.

AI responses must be requested in structured JSON format and validated before use.

## 6. Safety Requirements

SR-1: Emergency keywords such as chest pain, difficulty breathing, stroke, seizure, severe bleeding, overdose, suicidal intent, and loss of consciousness must trigger EMERGENCY severity.

SR-2: HIGH severity symptoms must tell users to seek same-day medical attention.

SR-3: EMERGENCY severity symptoms must tell users to call their local emergency number or go to an emergency room immediately.

SR-4: The system must never tell users they definitely have a disease.

SR-5: The system must use language such as "may indicate", "could be related to", and "please consult a doctor".

SR-6: The system shall include the user's age, medications, allergies, and chronic conditions in future AI context where available.

## 7. Current Implementation Status

Implemented:

- Next.js project foundation.
- TypeScript configuration.
- Supabase client/server helpers.
- Server-only environment handling.
- Auth API foundation.
- Login and signup pages.
- Protected app shell.
- Symptom-check API foundation.
- Rule-based safety keyword detection.
- Profile API foundation.
- Medication, allergy, and chronic condition API foundation.
- Lint, typecheck, and production build verification.

Not yet fully implemented:

- Supabase SQL schema in repo.
- Production profile UI forms.
- Report upload and analysis pipeline.
- Timeline module.
- Severity alert persistence and UI.
- Symptom chat UI and persisted sessions.
- Automated tests.

## 8. Acceptance Criteria

The MVP shall be considered acceptable when:

- Users can sign up, log in, and access protected pages.
- Users can create medical profile context.
- Users can upload and view medical reports.
- Reports can be analyzed safely with AI and rule validation.
- Users can submit symptoms and receive rule-first safety guidance.
- Emergency symptoms bypass AI and immediately return emergency instructions.
- Users can view important timeline events.
- User data is protected by authentication and database RLS.
- The app passes lint, typecheck, build, and core safety tests.

