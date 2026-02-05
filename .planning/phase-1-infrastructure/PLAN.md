# Phase 1: Infrastructure - Implementation Plan

## Overview
3 atomic plans covering: Project Setup, Authentication, Database & Storage

---

## Plan 1.1: Project Scaffolding

<task type="auto">
  <n>Initialize Next.js Project with TypeScript</n>
  <files>
    - package.json (create)
    - tsconfig.json (create)
    - next.config.js (create)
    - .gitignore (create)
    - .env.local.example (create)
  </files>
  <action>
    1. Create new Next.js 14 project with App Router:
       ```bash
       npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*"
       ```

    2. Install core dependencies:
       ```bash
       npm install @supabase/ssr @supabase/supabase-js
       npm install class-variance-authority clsx tailwind-merge
       npm install lucide-react
       npm install -D supabase
       ```

    3. Create .env.local.example with required variables:
       ```
       NEXT_PUBLIC_SUPABASE_URL=your-project-url
       NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
       SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
       NEXT_PUBLIC_SITE_URL=http://localhost:3000
       ```

    4. Update .gitignore to include:
       - .env.local
       - .env*.local
       - supabase/.branches
       - supabase/.temp
  </action>
  <verify>
    ```bash
    npm run dev
    # Should start on localhost:3000 without errors

    npm run build
    # Should complete without type errors
    ```
  </verify>
  <done>
    - Next.js dev server runs successfully
    - TypeScript compiles without errors
    - All dependencies installed
    - Environment template created
  </done>
</task>

<task type="auto">
  <n>Configure Tailwind and shadcn/ui</n>
  <files>
    - tailwind.config.ts (modify)
    - app/globals.css (modify)
    - components/ui/* (create)
    - lib/utils.ts (create)
    - components.json (create)
  </files>
  <action>
    1. Initialize shadcn/ui:
       ```bash
       npx shadcn@latest init
       ```
       Select options:
       - Style: Default
       - Base color: Slate
       - CSS variables: Yes

    2. Add essential components:
       ```bash
       npx shadcn@latest add button
       npx shadcn@latest add input
       npx shadcn@latest add label
       npx shadcn@latest add card
       npx shadcn@latest add dialog
       npx shadcn@latest add dropdown-menu
       npx shadcn@latest add avatar
       npx shadcn@latest add toast
       npx shadcn@latest add form
       ```

    3. Create lib/utils.ts with cn helper:
       ```typescript
       import { type ClassValue, clsx } from "clsx";
       import { twMerge } from "tailwind-merge";

       export function cn(...inputs: ClassValue[]) {
         return twMerge(clsx(inputs));
       }
       ```

    4. Update tailwind.config.ts with brand colors:
       - Primary: Indigo (#4F46E5)
       - Add custom animation for loading states
  </action>
  <verify>
    Create a test page that renders:
    ```tsx
    import { Button } from "@/components/ui/button";
    export default function Test() {
      return <Button>Test</Button>;
    }
    ```
    Button should render with correct styling.
  </verify>
  <done>
    - shadcn/ui initialized
    - All essential components available
    - Custom colors configured
    - Test component renders correctly
  </done>
</task>

<task type="auto">
  <n>Create Base Layout Structure</n>
  <files>
    - app/layout.tsx (modify)
    - app/page.tsx (modify)
    - components/layout/header.tsx (create)
    - components/layout/footer.tsx (create)
    - components/layout/sidebar.tsx (create)
    - app/(auth)/layout.tsx (create)
    - app/(dashboard)/layout.tsx (create)
  </files>
  <action>
    1. Update app/layout.tsx:
       - Add Inter font from next/font/google
       - Set up metadata (title, description)
       - Add Toaster component for notifications

    2. Create components/layout/header.tsx:
       - Logo on left
       - Navigation links (Dashboard, Case Studies)
       - User menu dropdown on right (avatar, settings, logout)
       - Responsive with mobile menu

    3. Create app/(auth)/layout.tsx:
       - Centered card layout for auth pages
       - No header/navigation
       - Simple background

    4. Create app/(dashboard)/layout.tsx:
       - Import Header component
       - Sidebar navigation (collapsible)
       - Main content area with proper padding
       - Protected route wrapper (checks auth)

    5. Update app/page.tsx as landing page:
       - Hero section with value prop
       - CTA buttons (Sign In, Get Started)
       - Simple feature highlights
  </action>
  <verify>
    ```bash
    npm run dev
    # Navigate to:
    # / - Landing page renders
    # /login - Auth layout (will 404, ok for now)
    # /dashboard - Dashboard layout (will 404, ok for now)
    ```
  </verify>
  <done>
    - Root layout configured with fonts and metadata
    - Auth layout is centered card style
    - Dashboard layout has header and sidebar
    - Landing page has hero and CTAs
    - Layouts are responsive
  </done>
</task>

---

## Plan 1.2: Authentication System

<task type="auto">
  <n>Set Up Supabase Project and Auth</n>
  <files>
    - lib/supabase/client.ts (create)
    - lib/supabase/server.ts (create)
    - lib/supabase/middleware.ts (create)
    - middleware.ts (create)
    - types/supabase.ts (create)
  </files>
  <action>
    1. Create Supabase project at supabase.com (manual step)
       - Note project URL and anon key
       - Enable Google OAuth provider in Authentication settings
       - Set redirect URL to: http://localhost:3000/api/auth/callback

    2. Create lib/supabase/client.ts for browser:
       ```typescript
       import { createBrowserClient } from '@supabase/ssr';

       export function createClient() {
         return createBrowserClient(
           process.env.NEXT_PUBLIC_SUPABASE_URL!,
           process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
         );
       }
       ```

    3. Create lib/supabase/server.ts for Server Components:
       ```typescript
       import { createServerClient } from '@supabase/ssr';
       import { cookies } from 'next/headers';

       export async function createClient() {
         const cookieStore = await cookies();
         return createServerClient(
           process.env.NEXT_PUBLIC_SUPABASE_URL!,
           process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
           {
             cookies: {
               getAll() { return cookieStore.getAll(); },
               setAll(cookiesToSet) {
                 cookiesToSet.forEach(({ name, value, options }) =>
                   cookieStore.set(name, value, options)
                 );
               },
             },
           }
         );
       }
       ```

    4. Create middleware.ts for route protection:
       - Check auth status on protected routes
       - Redirect unauthenticated users to /login
       - Redirect authenticated users from /login to /dashboard
       - Matcher: ['/dashboard/:path*', '/case-studies/:path*', '/settings/:path*']

    5. Generate TypeScript types:
       ```bash
       npx supabase gen types typescript --project-id=YOUR_PROJECT_ID > types/supabase.ts
       ```
  </action>
  <verify>
    ```bash
    # Check types compile
    npm run build

    # Test middleware redirects (after auth pages exist)
    # Unauthenticated user at /dashboard -> redirects to /login
    ```
  </verify>
  <done>
    - Supabase client configured for browser and server
    - Middleware protects routes correctly
    - Types generated from database
    - Environment variables documented
  </done>
</task>

<task type="auto">
  <n>Implement Login and Signup Pages</n>
  <files>
    - app/(auth)/login/page.tsx (create)
    - app/(auth)/signup/page.tsx (create)
    - components/auth/login-form.tsx (create)
    - components/auth/signup-form.tsx (create)
    - components/auth/oauth-buttons.tsx (create)
    - app/api/auth/callback/route.ts (create)
  </files>
  <action>
    1. Create components/auth/oauth-buttons.tsx:
       - Google sign-in button with icon
       - Uses supabase.auth.signInWithOAuth
       - Handles loading state
       - Error toast on failure

    2. Create components/auth/login-form.tsx:
       - Email input (validated)
       - Password input
       - Submit button with loading state
       - "Forgot password?" link (placeholder)
       - Uses supabase.auth.signInWithPassword
       - Redirects to /dashboard on success

    3. Create components/auth/signup-form.tsx:
       - Full name input
       - Email input (validated)
       - Password input (min 8 chars)
       - Confirm password input
       - Submit button with loading state
       - Uses supabase.auth.signUp
       - Shows "check email" message on success

    4. Create app/(auth)/login/page.tsx:
       - Tabs or single view with OAuth + email/password
       - Link to signup page
       - Clean, centered design

    5. Create app/(auth)/signup/page.tsx:
       - Signup form
       - Link to login page
       - Terms of service checkbox (placeholder)

    6. Create app/api/auth/callback/route.ts:
       - Handles OAuth callback
       - Exchanges code for session
       - Redirects to /dashboard
  </action>
  <verify>
    ```bash
    npm run dev
    # Test flows:
    # 1. Go to /login
    # 2. Click Google sign in -> redirects to Google -> back to /dashboard
    # 3. Go to /signup
    # 4. Fill form -> submit -> "check email" message
    # 5. Confirm email (in Supabase or email) -> can log in
    ```
  </verify>
  <done>
    - Login page renders with OAuth and email options
    - Signup page renders with form
    - OAuth flow completes successfully
    - Email/password signup sends confirmation
    - Login redirects to dashboard
    - Error states handled with toasts
  </done>
</task>

<task type="auto">
  <n>Implement User Session and Profile</n>
  <files>
    - components/auth/user-menu.tsx (create)
    - app/(dashboard)/settings/page.tsx (create)
    - components/settings/profile-form.tsx (create)
    - lib/actions/auth.ts (create)
    - lib/actions/profile.ts (create)
  </files>
  <action>
    1. Create lib/actions/auth.ts with Server Actions:
       ```typescript
       'use server';
       import { createClient } from '@/lib/supabase/server';
       import { redirect } from 'next/navigation';

       export async function signOut() {
         const supabase = await createClient();
         await supabase.auth.signOut();
         redirect('/login');
       }
       ```

    2. Create components/auth/user-menu.tsx:
       - Avatar with user initial or image
       - Dropdown menu (shadcn DropdownMenu)
       - Items: Settings, Sign Out
       - Sign Out calls signOut server action

    3. Create lib/actions/profile.ts:
       - updateProfile(formData) server action
       - Updates profiles table
       - Returns success/error state

    4. Create components/settings/profile-form.tsx:
       - Full name input (pre-filled)
       - Avatar upload (future, placeholder for now)
       - Save button with loading state
       - Success toast on save

    5. Create app/(dashboard)/settings/page.tsx:
       - Page title "Settings"
       - Tabs: Profile, Branding (branding placeholder)
       - Profile tab shows profile form
  </action>
  <verify>
    ```bash
    npm run dev
    # Test as logged-in user:
    # 1. User menu shows in header
    # 2. Click Settings -> goes to settings page
    # 3. Update name -> save -> success message
    # 4. Click Sign Out -> redirects to login
    # 5. Try to access /dashboard -> redirected to login
    ```
  </verify>
  <done>
    - User menu displays user info
    - Settings page renders with profile form
    - Profile updates save to database
    - Sign out clears session
    - Protected routes redirect when logged out
  </done>
</task>

---

## Plan 1.3: Database and Storage

<task type="auto">
  <n>Create Database Schema and Migrations</n>
  <files>
    - supabase/migrations/001_create_profiles.sql (create)
    - supabase/migrations/002_create_case_studies.sql (create)
    - supabase/migrations/003_create_brand_settings.sql (create)
    - supabase/config.toml (create)
  </files>
  <action>
    1. Initialize Supabase locally:
       ```bash
       npx supabase init
       ```

    2. Create supabase/migrations/001_create_profiles.sql:
       - profiles table (id, full_name, avatar_url, timestamps)
       - RLS policies for own profile access
       - Trigger to create profile on user signup
       - See RESEARCH.md for full SQL

    3. Create supabase/migrations/002_create_case_studies.sql:
       - case_studies table with all fields
       - case_study_status enum
       - RLS policies (own access + public for published)
       - Unique constraint on user_id + slug
       - See RESEARCH.md for full SQL

    4. Create supabase/migrations/003_create_brand_settings.sql:
       - brand_settings table
       - One-to-one with user (unique user_id)
       - Default values for colors
       - RLS policies
       - See RESEARCH.md for full SQL

    5. Push migrations to Supabase:
       ```bash
       npx supabase db push
       ```

    6. Regenerate TypeScript types:
       ```bash
       npx supabase gen types typescript --project-id=YOUR_PROJECT_ID > types/supabase.ts
       ```
  </action>
  <verify>
    ```bash
    # In Supabase dashboard:
    # 1. Check Tables: profiles, case_studies, brand_settings exist
    # 2. Check RLS is enabled on all tables
    # 3. Check policies are created

    # Test profile creation:
    # 1. Sign up new user
    # 2. Check profiles table has entry
    ```
  </verify>
  <done>
    - All three tables created in Supabase
    - RLS policies active and correct
    - Profile auto-creates on signup
    - TypeScript types match schema
    - Migrations can be re-run cleanly
  </done>
</task>

<task type="auto">
  <n>Configure File Storage</n>
  <files>
    - supabase/migrations/004_create_storage_buckets.sql (create)
    - lib/supabase/storage.ts (create)
    - components/ui/file-upload.tsx (create)
  </files>
  <action>
    1. Create storage buckets via SQL or Dashboard:
       ```sql
       -- In Supabase SQL editor or migration
       insert into storage.buckets (id, name, public)
       values ('assets', 'assets', true);

       -- Storage policies
       create policy "Users can upload to own folder"
       on storage.objects for insert
       with check (
         bucket_id = 'assets' AND
         auth.uid()::text = (storage.foldername(name))[1]
       );

       create policy "Users can update own files"
       on storage.objects for update
       using (
         bucket_id = 'assets' AND
         auth.uid()::text = (storage.foldername(name))[1]
       );

       create policy "Users can delete own files"
       on storage.objects for delete
       using (
         bucket_id = 'assets' AND
         auth.uid()::text = (storage.foldername(name))[1]
       );

       create policy "Public read access"
       on storage.objects for select
       using (bucket_id = 'assets');
       ```

    2. Create lib/supabase/storage.ts:
       ```typescript
       import { createClient } from './client';

       export async function uploadFile(
         file: File,
         path: string
       ): Promise<{ url: string } | { error: string }> {
         const supabase = createClient();
         const { data, error } = await supabase.storage
           .from('assets')
           .upload(path, file, { upsert: true });

         if (error) return { error: error.message };

         const { data: { publicUrl } } = supabase.storage
           .from('assets')
           .getPublicUrl(data.path);

         return { url: publicUrl };
       }

       export async function deleteFile(path: string) {
         const supabase = createClient();
         return supabase.storage.from('assets').remove([path]);
       }
       ```

    3. Create components/ui/file-upload.tsx:
       - Drag and drop zone
       - Click to select file
       - File type validation (images only for now)
       - Size validation (max 5MB)
       - Upload progress indicator
       - Preview of uploaded file
       - Props: onUpload, accept, maxSize
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Create test page with FileUpload component
    # 2. Upload an image
    # 3. Check Supabase Storage dashboard for file
    # 4. Check returned URL is accessible
    # 5. Try uploading file > 5MB -> error shown
    # 6. Try uploading non-image -> error shown
    ```
  </verify>
  <done>
    - Storage bucket created with correct policies
    - Upload function works and returns public URL
    - File upload component handles drag/drop
    - Validation prevents invalid files
    - Uploaded files accessible via URL
  </done>
</task>

<task type="auto">
  <n>Create Dashboard and Case Studies List</n>
  <files>
    - app/(dashboard)/dashboard/page.tsx (create)
    - app/(dashboard)/case-studies/page.tsx (create)
    - components/case-study/case-study-card.tsx (create)
    - components/dashboard/empty-state.tsx (create)
    - lib/actions/case-studies.ts (create)
  </files>
  <action>
    1. Create lib/actions/case-studies.ts:
       ```typescript
       'use server';
       import { createClient } from '@/lib/supabase/server';

       export async function getCaseStudies() {
         const supabase = await createClient();
         const { data: { user } } = await supabase.auth.getUser();

         const { data, error } = await supabase
           .from('case_studies')
           .select('*')
           .eq('user_id', user?.id)
           .order('updated_at', { ascending: false });

         return { data, error };
       }

       export async function createCaseStudy(title: string) {
         const supabase = await createClient();
         const { data: { user } } = await supabase.auth.getUser();

         const slug = title.toLowerCase().replace(/\s+/g, '-');

         const { data, error } = await supabase
           .from('case_studies')
           .insert({
             user_id: user?.id,
             title,
             slug,
             status: 'draft'
           })
           .select()
           .single();

         return { data, error };
       }
       ```

    2. Create components/case-study/case-study-card.tsx:
       - Card showing: title, status badge, last updated
       - Hover state with subtle lift
       - Click navigates to case study editor
       - Dropdown menu: Edit, Duplicate, Delete

    3. Create components/dashboard/empty-state.tsx:
       - Illustration or icon
       - "No case studies yet" message
       - CTA button to create first one

    4. Create app/(dashboard)/dashboard/page.tsx:
       - Welcome message with user name
       - Quick stats (total case studies, published)
       - Recent case studies (last 3)
       - CTA to create new case study

    5. Create app/(dashboard)/case-studies/page.tsx:
       - Page header with "New Case Study" button
       - Grid of case study cards
       - Empty state when no case studies
       - Filter by status (future, placeholder)
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Login and go to /dashboard
    # 2. See welcome message and empty state
    # 3. Go to /case-studies
    # 4. See empty state with CTA
    # 5. Create case study via Supabase dashboard
    # 6. Refresh -> case study card appears
    # 7. Card shows correct title and status
    ```
  </verify>
  <done>
    - Dashboard shows user greeting and stats
    - Case studies page lists all user's case studies
    - Cards display correctly with status
    - Empty state shows when no case studies
    - Actions ready for CRUD operations
    - Navigation between pages works
  </done>
</task>

---

## Wave Execution Strategy

### Wave 1 (Parallel)
- Task: Initialize Next.js Project
- Task: Set Up Supabase Project (manual)

### Wave 2 (Sequential after Wave 1)
- Task: Configure Tailwind and shadcn/ui

### Wave 3 (Sequential after Wave 2)
- Task: Create Base Layout Structure

### Wave 4 (Parallel after Wave 3)
- Task: Set Up Supabase Auth
- Task: Create Database Schema

### Wave 5 (Sequential after Wave 4)
- Task: Implement Login and Signup Pages

### Wave 6 (Parallel after Wave 5)
- Task: Implement User Session and Profile
- Task: Configure File Storage

### Wave 7 (Sequential after Wave 6)
- Task: Create Dashboard and Case Studies List

---

## Git Commit Strategy

```
feat(phase-1): initialize next.js project with typescript
feat(phase-1): configure tailwind and shadcn/ui components
feat(phase-1): create base layout structure
feat(phase-1): set up supabase auth configuration
feat(phase-1): implement login and signup pages
feat(phase-1): add user session and profile management
feat(phase-1): create database schema and migrations
feat(phase-1): configure file storage with upload component
feat(phase-1): create dashboard and case studies list
docs(phase-1): complete phase 1 summary
```
