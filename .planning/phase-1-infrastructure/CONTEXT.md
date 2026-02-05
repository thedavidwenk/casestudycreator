# Phase 1: Infrastructure - Context & Design Decisions

## Overview
This phase establishes the foundation: authentication, database, file storage, and base UI.

## Design Decisions

### Authentication UX

**Login Flow**
- Landing page with clear CTA "Get Started" or "Sign In"
- Single page with tabs: "Sign In" | "Sign Up"
- OAuth buttons prominently displayed (reduce friction)
- Email/password as secondary option

**Post-Auth Flow**
- New users → Onboarding (name, optional profile pic) → Dashboard
- Returning users → Dashboard directly

**Session Handling**
- JWT tokens stored in httpOnly cookies
- Refresh tokens for extended sessions
- 7-day session expiry (refreshable)
- Logout clears all tokens

### Layout & Navigation

**Authenticated Layout**
```
┌─────────────────────────────────────────────────────────┐
│  Logo          [Dashboard] [My Case Studies]    [User] │
├─────────────────────────────────────────────────────────┤
│                                                         │
│                    Main Content                         │
│                                                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Navigation Structure**
- Dashboard: Overview of case studies, quick actions
- My Case Studies: List/grid of all case studies
- New Case Study: Start the creation flow
- Settings: Profile, branding, account

**Responsive Behavior**
- Desktop: Full navigation visible
- Tablet: Condensed navigation
- Mobile: Hamburger menu with slide-out drawer

### Visual Design System

**Color Palette (App Chrome)**
- Primary: Indigo-600 (#4F46E5)
- Background: Slate-50 (#F8FAFC)
- Surface: White (#FFFFFF)
- Text Primary: Slate-900 (#0F172A)
- Text Secondary: Slate-500 (#64748B)

**Typography**
- Font: Inter (system fallback: -apple-system, sans-serif)
- Headings: Semibold
- Body: Regular
- Scale: 14px base, modular scale 1.25

**Component Style**
- Rounded corners (8px default)
- Subtle shadows (sm for cards, md for modals)
- Hover states with gentle transitions (150ms)

### Database Schema Design

**Users Table**
- Stores auth info + profile
- Soft delete support
- Timestamps for audit

**Case Studies Table**
- Belongs to user
- Status: draft | published | archived
- Version field for future history

**Brand Settings Table**
- One-to-one with user
- Stores logo URL, colors
- JSON field for extended settings

### File Upload Strategy

**Supported Types**
- Images: PNG, JPG, JPEG, SVG, WebP
- Max size: 5MB per file

**Storage Structure**
```
/{user_id}/
  /logos/
    logo-{timestamp}.{ext}
  /case-studies/
    /{case_study_id}/
      /images/
```

**URL Strategy**
- Signed URLs for private assets
- Public URLs for published case study assets

## Edge Cases

### Authentication
- **Email already exists**: Show clear error, suggest login
- **OAuth account exists, trying email**: Link accounts or show guidance
- **Session expired mid-action**: Save state, prompt re-login, restore
- **Password reset flow**: Email link, 1-hour expiry

### File Upload
- **File too large**: Client-side validation with clear message
- **Invalid file type**: Reject with supported types list
- **Upload fails**: Retry mechanism with exponential backoff
- **Orphaned files**: Cleanup job (future consideration)

### Navigation
- **Deep link to protected route**: Redirect to login, then back
- **Browser back from auth**: Handle gracefully
- **Multiple tabs**: Session sync across tabs

## Constraints

### Performance
- Initial page load < 2s
- Auth operations < 500ms
- File upload feedback immediate

### Security
- HTTPS only
- CSRF protection
- Rate limiting on auth endpoints
- File type validation server-side

### Accessibility
- ARIA labels on interactive elements
- Keyboard navigation support
- Focus management in modals
- Color contrast 4.5:1 minimum
