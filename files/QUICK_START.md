# Medimate — Implementation Quick-Start Guide

**Status:** Ready to begin Phase 2 (Core Implementation)  
**Estimated Time:** 8-12 weeks for full MVP  
**Next Step:** Follow Phase 1 setup instructions, then Phase 2 code generation

---

## PREREQUISITES CHECKLIST

Before beginning implementation, ensure you have:

### Required Accounts & Keys

- [ ] **Supabase Account**
  - Sign up: https://supabase.com
  - Create new project (free tier available)
  - Save: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_KEY

- [ ] **Google Gemini API Key**
  - Sign up: https://ai.google.dev
  - Enable Gemini API
  - Create API key
  - Save: GEMINI_API_KEY

- [ ] **Vercel Account**
  - Sign up: https://vercel.com
  - Connect GitHub account
  - (Deployment comes later)

- [ ] **GitHub Account**
  - Will store project repository
  - Vercel integrates with this

### Local Development Tools

- [ ] **Node.js** (18+ or latest LTS)
  ```bash
  node --version  # Should be v18+
  ```

- [ ] **npm** (comes with Node)
  ```bash
  npm --version
  ```

- [ ] **Git**
  ```bash
  git --version
  ```

- [ ] **Code Editor** (VS Code recommended)
  - Download: https://code.visualstudio.com
  - Extensions: ES7+ React/Redux/React-Native snippets, Tailwind CSS IntelliSense

---

## PHASE 1: INFRASTRUCTURE SETUP (Days 1-2)

### Step 1.1: Create Supabase Project

1. Go to https://supabase.com and sign up
2. Create new project:
   - Name: `medimate` (or your choice)
   - Database password: Generate strong password (save it)
   - Region: Choose closest to your location
3. Wait for project to initialize (5-10 minutes)
4. Go to Project Settings → API
5. Save these credentials:
   ```
   SUPABASE_URL = Project URL
   SUPABASE_ANON_KEY = anon/public key
   SUPABASE_SERVICE_KEY = service_role key (KEEP SECRET!)
   ```

### Step 1.2: Set Up Supabase Authentication

1. In Supabase dashboard, go to Authentication → Providers
2. Enable Email Provider:
   - Default to enabled
   - No additional setup needed
3. (Optional) Enable Google OAuth:
   - Go to Google Cloud Console
   - Create OAuth 2.0 credentials
   - Add redirect URL: `https://your-supabase-url/auth/v1/callback`
   - Copy Client ID and Secret into Supabase Auth settings

### Step 1.3: Create Supabase Storage Bucket

1. Supabase Dashboard → Storage
2. Create new bucket:
   - Name: `medical-reports`
   - Public: OFF (private)
   - File size limit: 10 MB
3. Click bucket name → Policies
4. Add RLS policy for uploads:
   ```sql
   CREATE POLICY "Users can upload own reports"
   ON storage.objects
   FOR INSERT
   WITH CHECK (
     auth.uid() = (storage.foldername(name))[1]::uuid
   );
   ```

### Step 1.4: Enable Row-Level Security

1. Supabase Dashboard → SQL Editor
2. New Query
3. Paste and run:
   ```sql
   -- Enable RLS on all tables
   ALTER TABLE auth.users ENABLE ROW LEVEL SECURITY;
   -- (RLS should already be enabled on Supabase Auth tables)
   ```

### Step 1.5: Create Gemini API Key

1. Go to https://ai.google.dev
2. Click "Get API key"
3. Create new API key
4. Enable these APIs:
   - Generative Language API
   - Vision API
5. Save API key:
   ```
   GEMINI_API_KEY = your-key-here
   ```

### Step 1.6: Create GitHub Repository

1. Go to https://github.com/new
2. Create repository:
   - Name: `medimate`
   - Description: "AI-powered health companion"
   - Public or Private (up to you)
   - Initialize with README
3. Clone to local machine:
   ```bash
   git clone https://github.com/YOUR_USERNAME/medimate.git
   cd medimate
   ```

---

## PHASE 2: DATABASE SETUP (Days 2-3)

### Step 2.1: Deploy Database Schema

1. Supabase Dashboard → SQL Editor
2. New Query
3. Copy entire SQL schema from `medimate-architecture.md` Database Schema section
4. Paste into editor
5. Run query
6. Verify all tables created:
   ```sql
   SELECT table_name FROM information_schema.tables
   WHERE table_schema = 'public';
   ```

**Expected tables:**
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

### Step 2.2: Verify RLS Policies

1. In SQL Editor, run:
   ```sql
   SELECT schemaname, tablename, policyname, permissive, roles
   FROM pg_policies
   WHERE schemaname = 'public'
   ORDER BY tablename;
   ```

2. Should see policies for each table
3. If missing, run RLS policy creation section from schema

### Step 2.3: Create Test Data (Optional)

```sql
-- Create test user (don't use this in production)
INSERT INTO auth.users (email, email_confirmed_at)
VALUES ('test@example.com', NOW())
RETURNING id;

-- Copy the returned ID (user_id)
-- Then create test profile:
INSERT INTO profiles (user_id, full_name, age, gender)
VALUES ('PASTE_USER_ID_HERE', 'Test User', 30, 'Male');
```

---

## PHASE 3: NEXT.JS PROJECT SETUP (Days 3-4)

### Step 3.1: Initialize Next.js Project

```bash
cd medimate  # (or your project directory)

npx create-next-app@latest . \
  --typescript \
  --tailwind \
  --eslint \
  --src-dir \
  --app-dir \
  --no-git
```

**Options when prompted:**
```
✔ Would you like to use ESLint? › Yes
✔ Would you like to use Tailwind CSS? › Yes
✔ Would you like to use `src/` directory? › Yes
✔ Would you like to use App Router? › Yes
✔ Would you like to customize the import alias? › Yes
✔ What import alias would you like configured? › @/*
```

### Step 3.2: Install Dependencies

```bash
npm install \
  @supabase/supabase-js \
  @supabase/ssr \
  zustand \
  @tanstack/react-query \
  zod \
  react-hook-form \
  @hookform/resolvers \
  axios \
  date-fns \
  lucide-react \
  clsx \
  class-variance-authority \
  tailwind-merge
```

### Step 3.3: Install shadcn/ui Components

```bash
npx shadcn-ui@latest init

# When prompted:
# ✔ Which style would you like to use? › Default
# ✔ Which color would you like as the base color? › Blue
# ✔ Do you want to use CSS variables for colors? › Yes

# Install core components:
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add form
npx shadcn-ui@latest add card
npx shadcn-ui@latest add alert
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add select
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add table
npx shadcn-ui@latest add progress
```

### Step 3.4: Create Environment Files

**File: `.env.local`** (for development)
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_KEY=eyJ...

# Gemini
GEMINI_API_KEY=AIzaSy...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**File: `.env.example`** (commit to git, don't include actual values)
```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

GEMINI_API_KEY=your-gemini-api-key

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 3.5: Create Supabase Client Library

**File: `src/lib/supabase/client.ts`**
```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### Step 3.6: Test Setup

```bash
npm run dev
```

Visit http://localhost:3000 — you should see Next.js default page.

---

## PHASE 4: GIT SETUP & COMMITS

### Step 4.1: Initialize Git Repository

```bash
git config user.name "Your Name"
git config user.email "your.email@example.com"

git add .
git commit -m "Initial Next.js + Tailwind + Supabase setup"
```

### Step 4.2: Add .gitignore

Ensure `.gitignore` includes:
```
.env.local
.env.*.local
.env.production.local
.env.development.local
node_modules/
.next/
.vercel/
*.log
```

### Step 4.3: Push to GitHub

```bash
git push origin main
```

---

## PHASE 5: FOLDER STRUCTURE CREATION

### Step 5.1: Create Directory Structure

```bash
mkdir -p src/components/{auth,dashboard,reports,symptom-checker,timeline,profile,layout,common,ui}
mkdir -p src/lib/{supabase,api,validators,auth,constants,utils,types}
mkdir -p src/services/{ai,safety,database,file}
mkdir -p src/hooks
mkdir -p src/contexts
mkdir -p src/app/{auth,protected}
mkdir -p __tests__/{unit,integration,fixtures}
```

### Step 5.2: Create Index Files

Each folder should have an `index.ts` file:

**File: `src/components/index.ts`**
```typescript
// Export all components for easier imports
export { default as LoginForm } from './auth/LoginForm'
export { default as Button } from './common/Button'
// ... etc
```

### Step 5.3: Create Base Layouts

**File: `src/app/layout.tsx`** (root layout)
```typescript
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Medimate - AI Health Companion',
  description: 'Secure medical records and AI-powered health guidance',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

---

## PHASE 6: FIRST COMMIT & READY FOR PHASE 2

### Step 6.1: Create Initial Commit

```bash
git add .
git commit -m "Project structure and configuration setup"
git push origin main
```

### Step 6.2: Verify Everything Works

```bash
npm run dev
```

Visit http://localhost:3000 and verify no errors in console.

---

## NEXT: PHASE 2 IMPLEMENTATION

Once Phase 1 is complete, you're ready for Phase 2 (Core Infrastructure):

**Phase 2 includes:**
1. Authentication system (signup/login)
2. Protected route structure
3. Auth context & hooks
4. Middleware setup
5. Profile management
6. Database utilities

**Estimated Timeline:**
- Phase 1 (Setup): 1-2 days
- Phase 2 (Core): 3-4 days
- Phase 3 (Features): 4-6 days
- Phase 4 (Polish): 2-3 days

**Total: 10-15 days for MVP**

---

## TROUBLESHOOTING

### Issue: Environment Variables Not Loading

**Solution:**
1. Restart Next.js dev server (`npm run dev`)
2. Check `.env.local` file exists and has correct names
3. Verify no quotes around values

### Issue: Supabase Connection Error

**Solution:**
1. Verify NEXT_PUBLIC_SUPABASE_URL is correct (with https://)
2. Check SUPABASE_ANON_KEY is the correct key (not service key)
3. Verify Supabase project is running (check dashboard)

### Issue: Tailwind CSS Not Working

**Solution:**
1. Verify `tailwind.config.ts` has correct content paths
2. Import global styles: `import './globals.css'` in root layout
3. Restart dev server

### Issue: Can't Create API Key on Google AI Studio

**Solution:**
1. Ensure you're logged in with Google account
2. Create new Google Cloud project if needed
3. Enable Generative Language API in Cloud Console
4. Wait 1-2 minutes for API to be available
5. Refresh and try again

---

## VERIFICATION CHECKLIST

Before moving to Phase 2, verify:

### Development Setup
- [ ] Node.js v18+ installed
- [ ] Next.js project created
- [ ] All npm dependencies installed
- [ ] `npm run dev` runs without errors

### Supabase Setup
- [ ] Supabase project created
- [ ] Database schema deployed
- [ ] RLS policies enabled
- [ ] Storage bucket created
- [ ] Authentication configured

### Gemini API
- [ ] API key created
- [ ] APIs enabled (Generative Language, Vision)
- [ ] Key saved in .env.local

### Project Organization
- [ ] Folder structure created
- [ ] .env.local exists with all keys
- [ ] .gitignore configured
- [ ] Git repository initialized
- [ ] Initial commit pushed to GitHub

### Files Created
- [ ] `src/lib/supabase/client.ts`
- [ ] `src/app/layout.tsx`
- [ ] `.env.local` with all credentials
- [ ] `.env.example` template

---

## CONTACT & SUPPORT

When you're ready to proceed with Phase 2 (Code Generation):

1. **Share Verification:**
   - Confirm all Phase 1 steps completed
   - Share project structure (tree)
   - Share Supabase project details

2. **Phase 2 Begins:**
   - Authentication system implementation
   - Database service layer
   - API route scaffolding
   - UI components foundation

3. **Key Documents:**
   - `medimate-architecture.md` — Full system design
   - `FOLDER_STRUCTURE.md` — Organization guide
   - `SAFETY_ARCHITECTURE.md` — Medical safety rules

---

## QUICK REFERENCE COMMANDS

```bash
# Development
npm run dev              # Start dev server on localhost:3000

# Building
npm run build            # Production build
npm run start            # Run production build

# Linting
npm run lint             # Run ESLint

# Git
git add .
git commit -m "message"
git push origin main

# Supabase CLI (optional)
npm install -g supabase
supabase projects list
```

---

**You're ready to begin! 🚀**

Once Phase 1 setup is complete, reply with confirmation and Phase 2 code generation will begin.
