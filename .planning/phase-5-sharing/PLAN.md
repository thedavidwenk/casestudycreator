# Phase 5: URL & Sharing - Implementation Plan

## Overview
2 atomic plans covering: Public Page Rendering, Share Functionality

---

## Plan 5.1: Public Page Rendering

<task type="auto">
  <n>Add Username to User Profiles</n>
  <files>
    - supabase/migrations/005_add_username.sql (create)
    - lib/actions/profile.ts (modify)
    - app/(dashboard)/settings/page.tsx (modify)
    - types/supabase.ts (regenerate)
  </files>
  <action>
    1. Create migration supabase/migrations/005_add_username.sql:
       ```sql
       -- Add username column
       alter table public.profiles
         add column username text unique;

       -- Create index
       create index idx_profiles_username on public.profiles(username);

       -- Function to generate username
       create or replace function generate_username(full_name text)
       returns text as $$
       declare
         base_username text;
         final_username text;
         counter int := 0;
       begin
         base_username := lower(regexp_replace(split_part(full_name, ' ', 1), '[^a-z0-9]', '', 'g'));
         if length(base_username) < 3 then
           base_username := 'user';
         end if;

         final_username := base_username;

         while exists(select 1 from public.profiles where username = final_username) loop
           counter := counter + 1;
           final_username := base_username || counter::text;
         end loop;

         return final_username;
       end;
       $$ language plpgsql;

       -- Update existing users
       update public.profiles
       set username = generate_username(coalesce(full_name, 'user'))
       where username is null;

       -- Make not null after populating
       alter table public.profiles
         alter column username set not null;
       ```

    2. Update lib/actions/profile.ts:
       - Add updateUsername(newUsername) server action
       - Validate username format (alphanumeric, hyphens, underscores)
       - Check uniqueness
       - Reserved usernames list

    3. Update settings page:
       - Add username field to profile form
       - Show current public URL preview
       - Validation feedback for invalid/taken usernames

    4. Regenerate types:
       ```bash
       npx supabase gen types typescript --project-id=YOUR_PROJECT_ID > types/supabase.ts
       ```
  </action>
  <verify>
    ```bash
    # Run migration
    npx supabase db push

    # Check in Supabase:
    # 1. profiles table has username column
    # 2. Existing users have generated usernames
    # 3. Index exists

    npm run dev
    # 1. Go to settings
    # 2. See username field
    # 3. Change username -> saves
    # 4. Try duplicate -> error
    ```
  </verify>
  <done>
    - Username column added to profiles
    - Existing users have usernames
    - Username can be updated
    - Validation prevents duplicates
    - Reserved usernames blocked
  </done>
</task>

<task type="auto">
  <n>Create Public Case Study Page</n>
  <files>
    - app/[username]/[slug]/page.tsx (create)
    - app/[username]/[slug]/not-found.tsx (create)
    - components/public/public-case-study.tsx (create)
    - components/public/public-header.tsx (create)
    - components/public/public-footer.tsx (create)
    - lib/queries/case-studies.ts (create)
  </files>
  <action>
    1. Create lib/queries/case-studies.ts:
       - getCaseStudyBySlug(username, slug) function
       - Joins with profiles and brand_settings
       - Returns null if not found or not published
       - See RESEARCH.md for implementation

    2. Create components/public/public-header.tsx:
       - Logo (if brand has one)
       - Case study title
       - Author name and role
       - Timeline
       - Brand accent bar

    3. Create components/public/public-footer.tsx:
       - "Created with CaseStudyGen" attribution
       - Link to author's other case studies (V2)
       - Optional: Social share buttons

    4. Create components/public/public-case-study.tsx:
       - PublicHeader component
       - Sections rendered with brand styling
       - Table of contents (sticky sidebar on desktop)
       - PublicFooter component
       - Minimal, clean design

    5. Create app/[username]/[slug]/page.tsx:
       - generateMetadata function for SEO
       - Server-side fetch of case study
       - 404 if not found or not published
       - Render PublicCaseStudy component
       - See RESEARCH.md for implementation

    6. Create app/[username]/[slug]/not-found.tsx:
       - Custom 404 page
       - "Case study not found" message
       - Link to home page
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Publish a case study (via DB for now)
    # 2. Navigate to /{username}/{slug}
    # 3. Page renders with content
    # 4. Brand colors applied
    # 5. SEO meta tags in source
    # 6. Navigate to invalid URL -> 404 page
    # 7. Navigate to draft case study -> 404
    ```
  </verify>
  <done>
    - Public page renders at correct URL
    - Content displays with brand styling
    - SEO meta tags generated
    - 404 for invalid or unpublished
    - Page is mobile responsive
  </done>
</task>

<task type="auto">
  <n>Add Open Graph Image Generation</n>
  <files>
    - app/api/og/[username]/[slug]/route.tsx (create)
    - app/[username]/[slug]/page.tsx (modify)
  </files>
  <action>
    1. Create app/api/og/[username]/[slug]/route.tsx:
       - Edge runtime for performance
       - Fetch case study data
       - Generate image with ImageResponse
       - Template:
         - Background: brand primary color or default
         - Logo (if exists)
         - Title (large, white text)
         - Author name and role (smaller, white text)
       - 1200x630 dimensions
       - See RESEARCH.md for implementation

    2. Update app/[username]/[slug]/page.tsx metadata:
       - Set og:image to /api/og/{username}/{slug}
       - Set twitter:image same
       - Add og:image:width and og:image:height

    3. Add caching headers:
       - Cache OG images for 1 hour
       - Revalidate on case study update
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Navigate to /api/og/{username}/{slug}
    # 2. Image renders with title and colors
    # 3. Check page source for og:image meta tag
    # 4. Test with social media debugger:
    #    - Facebook Sharing Debugger
    #    - Twitter Card Validator
    ```
  </verify>
  <done>
    - OG image API returns valid image
    - Image includes title and brand
    - Meta tags reference correct URL
    - Images cached appropriately
    - Social previews work
  </done>
</task>

---

## Plan 5.2: Share Functionality

<task type="auto">
  <n>Implement Publish/Unpublish Flow</n>
  <files>
    - lib/actions/sharing.ts (create)
    - lib/sharing/slug.ts (create)
    - components/sharing/publish-toggle.tsx (create)
    - app/(dashboard)/case-studies/[id]/edit/page.tsx (modify)
  </files>
  <action>
    1. Create lib/sharing/slug.ts:
       - generateSlug(title) function
       - validateSlug(slug) function
       - generateUniqueSlug(title, userId, excludeId) function
       - RESERVED_SLUGS constant
       - See RESEARCH.md for implementations

    2. Create lib/actions/sharing.ts:
       - publishCaseStudy(id) - validates and publishes
       - unpublishCaseStudy(id) - sets back to draft
       - updateSlug(id, newSlug) - changes URL slug
       - Validation: all sections must have content
       - See RESEARCH.md for implementations

    3. Create components/sharing/publish-toggle.tsx:
       - Switch component for publish state
       - Loading state during toggle
       - Error handling with toast
       - Confirmation for unpublish

    4. Update case study editor page:
       - Add publish toggle to header
       - Show "Draft" or "Published" badge
       - If published, show public URL
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Open case study editor
    # 2. See publish toggle (off for draft)
    # 3. Toggle on -> publishes (if complete)
    # 4. Toggle incomplete case study -> error message
    # 5. Visit public URL -> page accessible
    # 6. Toggle off -> unpublishes
    # 7. Visit public URL -> 404
    ```
  </verify>
  <done>
    - Publish toggle works
    - Validates content completeness
    - Public URL becomes accessible
    - Unpublish immediately removes access
    - Error handling with feedback
  </done>
</task>

<task type="auto">
  <n>Create Share Dialog</n>
  <files>
    - components/sharing/share-dialog.tsx (create)
    - components/sharing/slug-editor.tsx (create)
    - components/sharing/copy-url-button.tsx (create)
    - components/case-study/editor/editor-header.tsx (modify)
  </files>
  <action>
    1. Create components/sharing/copy-url-button.tsx:
       - Button with copy icon
       - Copies URL to clipboard
       - Changes to checkmark on success
       - Resets after 2 seconds

    2. Create components/sharing/slug-editor.tsx:
       - Input for editing slug
       - Live preview of full URL
       - Validation feedback
       - Save button
       - Warning if changing published URL

    3. Create components/sharing/share-dialog.tsx:
       - Dialog/modal component
       - Publish toggle at top
       - Public URL display (if published)
       - Copy URL button
       - Open in new tab button
       - Slug editor section
       - See RESEARCH.md for implementation

    4. Update editor header:
       - Add "Share" button
       - Opens ShareDialog
       - Badge showing current status
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Open case study editor
    # 2. Click "Share" button
    # 3. Dialog opens with current settings
    # 4. Toggle publish -> URL appears
    # 5. Click copy -> URL copied
    # 6. Click open -> new tab with public page
    # 7. Edit slug -> URL updates
    # 8. Save slug -> persists
    ```
  </verify>
  <done>
    - Share dialog opens correctly
    - Publish toggle integrated
    - Copy URL works
    - Open in new tab works
    - Slug editing works
    - All changes persist
  </done>
</task>

<task type="auto">
  <n>Finalize Public Page Polish</n>
  <files>
    - components/public/public-case-study.tsx (modify)
    - app/[username]/[slug]/page.tsx (modify)
    - styles/public.css (create)
  </files>
  <action>
    1. Create styles/public.css:
       - Clean typography for public page
       - Proper spacing and margins
       - Code block styling
       - Image styling (future)
       - Print styles

    2. Polish public-case-study.tsx:
       - Add smooth scroll navigation
       - Add reading progress indicator
       - Add "scroll to top" button
       - Ensure all sections render correctly
       - Add structured data (Schema.org)

    3. Add structured data to page:
       ```typescript
       const structuredData = {
         '@context': 'https://schema.org',
         '@type': 'Article',
         headline: caseStudy.title,
         author: {
           '@type': 'Person',
           name: caseStudy.author.name,
         },
         datePublished: caseStudy.published_at,
         // ...
       };
       ```

    4. Performance optimizations:
       - Ensure minimal JavaScript
       - Optimize images (lazy loading)
       - Check Core Web Vitals

    5. Accessibility check:
       - Heading hierarchy
       - Link text
       - Color contrast
       - Keyboard navigation
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. View public page
    # 2. Scroll -> progress indicator updates
    # 3. Check page source -> structured data present
    # 4. Lighthouse audit -> 90+ score
    # 5. Test with screen reader
    # 6. Print page -> looks good
    ```
  </verify>
  <done>
    - Public page is polished
    - Structured data added
    - Performance optimized
    - Accessibility verified
    - Print styles work
  </done>
</task>

---

## Wave Execution Strategy

### Wave 1 (Sequential)
- Task: Add Username to User Profiles

### Wave 2 (Sequential after Wave 1)
- Task: Create Public Case Study Page

### Wave 3 (Sequential after Wave 2)
- Task: Add Open Graph Image Generation

### Wave 4 (Parallel with Wave 2-3)
- Task: Implement Publish/Unpublish Flow

### Wave 5 (Sequential after Wave 4)
- Task: Create Share Dialog

### Wave 6 (Sequential after Wave 5)
- Task: Finalize Public Page Polish

---

## Git Commit Strategy

```
feat(phase-5): add username to user profiles
feat(phase-5): create public case study page with ssr
feat(phase-5): add open graph image generation
feat(phase-5): implement publish/unpublish flow
feat(phase-5): create share dialog with url management
feat(phase-5): finalize public page polish and seo
docs(phase-5): complete phase 5 summary
```
