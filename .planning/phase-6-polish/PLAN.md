# Phase 6: Polish & Launch - Implementation Plan

## Overview
3 atomic plans covering: Error Handling & Loading States, Performance & Analytics, Launch Preparation

---

## Plan 6.1: Error Handling & Loading States

<task type="auto">
  <n>Implement Error Boundaries</n>
  <files>
    - components/error-boundary.tsx (create)
    - app/error.tsx (create)
    - app/not-found.tsx (create)
    - app/(dashboard)/error.tsx (create)
    - app/layout.tsx (modify)
  </files>
  <action>
    1. Create components/error-boundary.tsx:
       - Class component with getDerivedStateFromError
       - Catches errors in children
       - Shows fallback UI with retry button
       - Reports errors (to Sentry when added)
       - See RESEARCH.md for implementation

    2. Create app/error.tsx:
       - Next.js app router error page
       - Uses 'use client' directive
       - Shows user-friendly error message
       - Reset button to retry
       - Link to go home

    3. Create app/not-found.tsx:
       - Custom 404 page
       - Friendly message
       - Search suggestion (future)
       - Link to home/dashboard

    4. Create app/(dashboard)/error.tsx:
       - Dashboard-specific error page
       - Maintains dashboard layout
       - Option to sign out if auth issue

    5. Update app/layout.tsx:
       - Wrap children in ErrorBoundary
       - Ensure errors don't crash entire app
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Navigate to /nonexistent -> custom 404
    # 2. Trigger error in dashboard -> error boundary catches
    # 3. Click retry -> attempts recovery
    # 4. Error logged to console (Sentry later)
    ```
  </verify>
  <done>
    - Error boundaries wrap major sections
    - Custom 404 page styled
    - Error pages show friendly messages
    - Retry functionality works
    - Errors logged for debugging
  </done>
</task>

<task type="auto">
  <n>Add Loading States and Skeletons</n>
  <files>
    - components/ui/empty-state.tsx (create)
    - components/skeletons/dashboard-skeleton.tsx (create)
    - components/skeletons/case-study-list-skeleton.tsx (create)
    - components/skeletons/editor-skeleton.tsx (create)
    - app/(dashboard)/dashboard/loading.tsx (create)
    - app/(dashboard)/case-studies/loading.tsx (create)
  </files>
  <action>
    1. Create components/ui/empty-state.tsx:
       - Reusable empty state component
       - Props: icon, title, description, action
       - Centered layout with CTA button
       - See RESEARCH.md for implementation

    2. Create skeleton components:
       - components/skeletons/dashboard-skeleton.tsx
         - Welcome message skeleton
         - Stats cards skeletons
         - Recent case studies skeletons
       - components/skeletons/case-study-list-skeleton.tsx
         - Grid of card skeletons
       - components/skeletons/editor-skeleton.tsx
         - Sidebar skeleton
         - Editor area skeleton
         - Toolbar skeleton

    3. Create loading.tsx files:
       - app/(dashboard)/dashboard/loading.tsx -> DashboardSkeleton
       - app/(dashboard)/case-studies/loading.tsx -> CaseStudyListSkeleton
       - app/(dashboard)/case-studies/[id]/edit/loading.tsx -> EditorSkeleton

    4. Add empty states where needed:
       - Dashboard with no case studies
       - Case studies list when empty
       - Settings with no brand configured
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Navigate to dashboard -> skeleton shows briefly
    # 2. Navigate to case studies -> skeleton shows
    # 3. Navigate to editor -> skeleton shows
    # 4. Empty state shows when appropriate
    # 5. Transitions are smooth
    ```
  </verify>
  <done>
    - All major routes have loading.tsx
    - Skeletons match actual content layout
    - Empty states guide user action
    - Transitions are smooth
  </done>
</task>

<task type="auto">
  <n>Improve Toast and Feedback System</n>
  <files>
    - components/ui/toast.tsx (modify if needed)
    - lib/hooks/use-toast.ts (create or modify)
    - components/feedback/success-animation.tsx (create)
  </files>
  <action>
    1. Ensure toast system is robust:
       - Toasts appear bottom-right
       - Success (green), Error (red), Warning (amber), Info (blue)
       - Auto-dismiss after 5 seconds
       - Dismiss button
       - Queue multiple toasts

    2. Create consistent feedback patterns:
       - Success: Green toast + optional checkmark animation
       - Error: Red toast + clear error message
       - Warning: Amber toast for non-blocking issues
       - Loading: Spinner in button + "Saving..." text

    3. Create components/feedback/success-animation.tsx:
       - Small animated checkmark
       - For inline success feedback
       - Used in copy buttons, save indicators

    4. Update all async operations:
       - Show loading state during operation
       - Show success/error toast on completion
       - Ensure button disabled during loading
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Save profile -> success toast
    # 2. Cause error -> error toast with message
    # 3. Copy URL -> inline checkmark feedback
    # 4. Multiple quick actions -> toasts queue properly
    ```
  </verify>
  <done>
    - Toast system works consistently
    - All async operations show feedback
    - Success animations work
    - Errors are clearly communicated
  </done>
</task>

---

## Plan 6.2: Performance & Analytics

<task type="auto">
  <n>Optimize Performance</n>
  <files>
    - next.config.js (modify)
    - components/case-study/editor/section-editor.tsx (modify)
    - components/brand/color-picker-field.tsx (modify)
  </files>
  <action>
    1. Add bundle analyzer:
       ```bash
       npm install -D @next/bundle-analyzer
       ```

    2. Update next.config.js:
       - Enable bundle analyzer
       - Configure image optimization
       - Add compression
       - Set up headers

    3. Implement code splitting:
       - Dynamic import for Tiptap editor
       - Dynamic import for color picker
       - Dynamic import for markdown export
       - Lazy load non-critical components

    4. Optimize images:
       - Use Next.js Image everywhere
       - Add blur placeholders
       - Implement lazy loading
       - Set proper sizing

    5. Run performance audit:
       ```bash
       npm run build
       npm run analyze
       ```
       Identify and fix large bundles

    6. Test Core Web Vitals:
       - Run Lighthouse
       - Fix any issues
       - Target score > 90
  </action>
  <verify>
    ```bash
    # Build and analyze
    ANALYZE=true npm run build

    # Check bundle sizes are reasonable
    # Main bundle < 200KB
    # Page bundles < 100KB each

    # Run Lighthouse on production build
    npm run build && npm run start
    # Lighthouse Performance > 90
    ```
  </verify>
  <done>
    - Bundle sizes optimized
    - Dynamic imports in place
    - Images optimized
    - Lighthouse score > 90
    - Core Web Vitals passing
  </done>
</task>

<task type="auto">
  <n>Integrate Analytics and Error Tracking</n>
  <files>
    - lib/analytics/posthog.ts (create)
    - lib/error-tracking/sentry.ts (create)
    - app/layout.tsx (modify)
    - .env.local (modify)
  </files>
  <action>
    1. Install dependencies:
       ```bash
       npm install posthog-js @sentry/nextjs
       npx @sentry/wizard@latest -i nextjs
       ```

    2. Create lib/analytics/posthog.ts:
       - Initialize PostHog
       - track() function for events
       - identify() for user identification
       - reset() for logout
       - See RESEARCH.md for implementation

    3. Create lib/error-tracking/sentry.ts:
       - Initialize Sentry
       - captureException() function
       - setUser() for user context
       - See RESEARCH.md for implementation

    4. Update app/layout.tsx:
       - Initialize analytics on mount
       - Set up error tracking

    5. Add tracking to key flows:
       - Sign up completed
       - Case study started
       - Research generated
       - Case study published
       - Export completed

    6. Add environment variables:
       ```
       NEXT_PUBLIC_POSTHOG_KEY=
       NEXT_PUBLIC_POSTHOG_HOST=
       NEXT_PUBLIC_SENTRY_DSN=
       ```
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Sign up -> event tracked in PostHog
    # 2. Cause error -> appears in Sentry
    # 3. Publish case study -> event tracked
    # 4. Check PostHog dashboard for events
    # 5. Check Sentry for any errors
    ```
  </verify>
  <done>
    - PostHog tracking events
    - Sentry catching errors
    - User context in both
    - Key events tracked
    - No console errors from analytics
  </done>
</task>

---

## Plan 6.3: Launch Preparation

<task type="auto">
  <n>UI Polish Pass</n>
  <files>
    - Various component files
    - tailwind.config.ts (modify if needed)
    - styles/globals.css (modify)
  </files>
  <action>
    1. Component consistency audit:
       - All buttons use correct variants
       - Spacing follows 4px grid
       - Colors from design tokens only
       - Icons consistent (Lucide)
       - Typography hierarchy correct

    2. Animation polish:
       - Add subtle transitions to all interactive elements
       - Ensure no jarring state changes
       - Loading states have smooth appearance/disappearance
       - Modal animations consistent

    3. Mobile experience:
       - Test all pages on mobile
       - Ensure touch targets are 44x44px minimum
       - Fix any overflow issues
       - Simplify navigation for mobile

    4. Accessibility pass:
       - Run axe DevTools
       - Fix any violations
       - Test keyboard navigation
       - Verify screen reader experience
       - Check color contrast

    5. Final visual review:
       - Check all pages at various viewport sizes
       - Verify dark mode works (if implemented)
       - Ensure consistent spacing
       - Fix any visual bugs
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Navigate through all pages
    # 2. Check on mobile viewport
    # 3. Run accessibility audit
    # 4. Test keyboard navigation
    # 5. Verify all states (loading, empty, error, success)
    ```
  </verify>
  <done>
    - UI is consistent throughout
    - Animations are polished
    - Mobile experience is good
    - Accessibility audit passes
    - No visual bugs remaining
  </done>
</task>

<task type="auto">
  <n>Add Tests</n>
  <files>
    - vitest.config.ts (create)
    - __tests__/lib/sharing/slug.test.ts (create)
    - __tests__/lib/brand/colors.test.ts (create)
    - e2e/auth.spec.ts (create)
    - e2e/case-study-flow.spec.ts (create)
    - package.json (modify)
  </files>
  <action>
    1. Set up Vitest:
       ```bash
       npm install -D vitest @testing-library/react @vitejs/plugin-react jsdom
       ```

    2. Create vitest.config.ts:
       - Configure React testing
       - Set up module aliases
       - Configure coverage

    3. Write unit tests:
       - lib/sharing/slug.ts (slug generation/validation)
       - lib/brand/colors.ts (contrast checking)
       - lib/export/markdown.ts (markdown conversion)

    4. Set up Playwright:
       ```bash
       npm install -D @playwright/test
       npx playwright install
       ```

    5. Write E2E tests:
       - Auth flow (signup, login, logout)
       - Case study creation flow
       - Publish and view public page
       - See RESEARCH.md for examples

    6. Add test scripts to package.json:
       ```json
       "test": "vitest run",
       "test:watch": "vitest",
       "test:e2e": "playwright test",
       "test:coverage": "vitest run --coverage"
       ```
  </action>
  <verify>
    ```bash
    # Run unit tests
    npm test

    # Run E2E tests
    npm run test:e2e

    # Check coverage
    npm run test:coverage
    # Target: > 60% coverage on critical paths
    ```
  </verify>
  <done>
    - Unit tests for critical utilities
    - E2E tests for main flows
    - Tests pass consistently
    - Coverage meets target
    - CI can run tests
  </done>
</task>

<task type="auto">
  <n>Complete Launch Checklist</n>
  <files>
    - public/favicon.ico (add)
    - public/apple-touch-icon.png (add)
    - app/robots.ts (create)
    - app/sitemap.ts (create)
    - vercel.json (create)
  </files>
  <action>
    1. Add favicon and app icons:
       - favicon.ico (32x32)
       - apple-touch-icon.png (180x180)
       - icon-192.png, icon-512.png (for PWA if needed)
       - Update app/layout.tsx metadata

    2. Create app/robots.ts:
       ```typescript
       export default function robots() {
         return {
           rules: { userAgent: '*', allow: '/' },
           sitemap: 'https://casestudygen.com/sitemap.xml',
         };
       }
       ```

    3. Create app/sitemap.ts:
       - Generate sitemap dynamically
       - Include public case study URLs
       - Include static pages

    4. Create vercel.json:
       - Security headers
       - Redirects if needed
       - See RESEARCH.md for configuration

    5. Final security check:
       - [ ] No exposed API keys in code
       - [ ] RLS policies verified
       - [ ] HTTPS enforced
       - [ ] Rate limiting on auth

    6. Prepare content:
       - [ ] Landing page copy finalized
       - [ ] Error messages reviewed
       - [ ] Terms of service
       - [ ] Privacy policy

    7. Set up monitoring:
       - [ ] Vercel Analytics enabled
       - [ ] Sentry alerts configured
       - [ ] Uptime monitoring (optional)
  </action>
  <verify>
    ```bash
    npm run build
    # No build errors

    # Check all pages render
    npm run start
    # Navigate through all routes

    # Verify production environment
    # Check /robots.txt
    # Check /sitemap.xml
    # Check security headers

    # Final Lighthouse audit
    # All scores > 90
    ```
  </verify>
  <done>
    - Favicon and icons in place
    - robots.txt and sitemap working
    - Security headers configured
    - All content finalized
    - Monitoring in place
    - Ready for production deployment
  </done>
</task>

---

## Wave Execution Strategy

### Wave 1 (Parallel)
- Task: Implement Error Boundaries
- Task: Optimize Performance

### Wave 2 (Sequential after Wave 1)
- Task: Add Loading States and Skeletons

### Wave 3 (Sequential after Wave 2)
- Task: Improve Toast and Feedback System

### Wave 4 (Sequential after Wave 3)
- Task: Integrate Analytics and Error Tracking

### Wave 5 (Parallel after Wave 4)
- Task: UI Polish Pass
- Task: Add Tests

### Wave 6 (Sequential after Wave 5)
- Task: Complete Launch Checklist

---

## Git Commit Strategy

```
feat(phase-6): implement error boundaries
feat(phase-6): add loading states and skeletons
feat(phase-6): improve toast and feedback system
feat(phase-6): optimize performance and bundle size
feat(phase-6): integrate analytics and error tracking
feat(phase-6): ui polish pass
feat(phase-6): add unit and e2e tests
feat(phase-6): complete launch checklist
docs(phase-6): complete phase 6 summary
```
