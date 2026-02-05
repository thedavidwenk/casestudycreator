# Phase 5: URL & Sharing - Context & Design Decisions

## Overview
This phase creates unique public URLs for case studies, renders public pages without authentication, and implements SEO optimization.

## Feature Scope (V1)

### Included
- Unique URL per case study (/{username}/{slug})
- Public page rendering (no auth required)
- Publish/unpublish toggle
- Basic SEO meta tags
- Share button with copy to clipboard
- Open Graph tags for social sharing

### Excluded (V2)
- Custom subdomains
- Password-protected pages
- View analytics
- Custom domain mapping

## URL Structure

### Pattern
```
https://app.casestudygen.com/{username}/{slug}

Examples:
- /johndoe/redesigning-checkout-flow
- /jane-smith/mobile-app-design-system
- /alex_designer/user-research-study
```

### Slug Generation
- Auto-generated from case study title
- Lowercase, hyphenated
- Special characters removed
- Unique per user (not globally)
- Editable by user

### Username
- Derived from user profile
- Auto-generated on signup: first name + random suffix
- User can customize in settings
- URL-safe characters only

## User Flow

### Publishing Flow
```
┌─────────────────────────────────────────────────────────────────┐
│  CASE STUDY EDITOR                                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  [Edit] [Preview] [Export] [Share ▼]                           │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  SHARE SETTINGS                                          │   │
│  │                                                          │   │
│  │  Status: ○ Draft  ● Published                           │   │
│  │                                                          │   │
│  │  Public URL:                                             │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │ casestudygen.com/johndoe/checkout-redesign    [📋]│  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  │                                                          │   │
│  │  [Edit URL Slug]                                         │   │
│  │                                                          │   │
│  │  Preview: [Open in new tab →]                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Public Page Layout
```
┌─────────────────────────────────────────────────────────────────┐
│  [Logo]                                    [View Portfolio →]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  PROJECT TITLE                                                  │
│  Company • Role • Jan 2024 - Mar 2024                          │
│  ═══════════════════════════════════════════════════════════   │
│                                                                 │
│  ## Overview                                                    │
│  [Content...]                                                   │
│                                                                 │
│  ## The Challenge                                               │
│  [Content...]                                                   │
│                                                                 │
│  [... more sections ...]                                        │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  Created with CaseStudyGen • View more from johndoe            │
└─────────────────────────────────────────────────────────────────┘
```

## Design Decisions

### URL Slug

**Auto-Generation**
```typescript
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')  // Remove special chars
    .replace(/\s+/g, '-')       // Replace spaces with hyphens
    .replace(/-+/g, '-')        // Remove duplicate hyphens
    .substring(0, 60);          // Limit length
}
```

**Uniqueness**
- Check uniqueness within user's case studies
- If collision, append number: `checkout-redesign-2`
- User can edit to any unique slug

### Publishing States

| State | URL Access | In Dashboard | Editable |
|-------|------------|--------------|----------|
| Draft | 404 | Shown | Yes |
| Published | Public | Shown with badge | Yes |

**State Transitions**
- Draft → Published: Requires all sections complete
- Published → Draft: Immediate, URL becomes 404
- No intermediate states

### SEO Meta Tags

**Basic Tags**
```html
<title>{title} | {username}'s Portfolio</title>
<meta name="description" content="{overview section, truncated to 160 chars}">
<link rel="canonical" href="https://app.casestudygen.com/{username}/{slug}">
```

**Open Graph**
```html
<meta property="og:title" content="{title}">
<meta property="og:description" content="{overview}">
<meta property="og:type" content="article">
<meta property="og:url" content="{canonical_url}">
<meta property="og:image" content="{generated_og_image or default}">
<meta property="og:site_name" content="CaseStudyGen">
```

**Twitter Card**
```html
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{overview}">
<meta name="twitter:image" content="{og_image}">
```

### OG Image Generation (Simple V1)

**Approach**: Static template with dynamic text
- Use Vercel OG or similar
- Template with brand colors
- Title prominently displayed
- Username and role
- Fallback to generic image

### Share Functionality

**Copy URL**
- Button copies full URL to clipboard
- Visual feedback: "Copied!"
- Works on all devices

**Share Menu (Future)**
- LinkedIn
- Twitter
- Email
- Direct link

## Edge Cases

### URL Handling
- **Username changed**: Old URLs break (V1 acceptable, redirect in V2)
- **Slug collision**: Auto-increment suffix
- **Reserved slugs**: Block: settings, edit, new, etc.
- **Very long titles**: Truncate slug at 60 chars

### Publishing
- **Incomplete case study**: Show what's missing, block publish
- **No sections edited**: Block publish with guidance
- **Unpublish active link**: Immediate 404, warn user

### Public Page
- **Author deleted account**: 404 or tombstone page
- **Slow load**: Skeleton loader
- **Missing images**: Placeholder

## Constraints

### Performance
- Public page load < 2s
- Static generation where possible
- Minimal JavaScript on public page

### SEO
- Server-side rendering for meta tags
- Structured data (Schema.org)
- Mobile-friendly
- Fast Core Web Vitals

### Privacy
- No tracking without consent
- No personal data exposed beyond chosen profile
- Option to exclude from search engines (future)
