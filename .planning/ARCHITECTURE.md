# Technical Architecture - Case Study Generator

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT (Browser)                                │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐   │
│  │  Next.js    │ │  React      │ │  Zustand    │ │  Tiptap Editor      │   │
│  │  App Router │ │  Components │ │  State      │ │  (Rich Text)        │   │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ HTTPS
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              VERCEL EDGE                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  Next.js Server (Node.js Runtime)                                    │   │
│  │  ├── Server Components (SSR)                                         │   │
│  │  ├── API Routes (/api/*)                                             │   │
│  │  ├── Server Actions                                                  │   │
│  │  └── Middleware (Auth, Routing)                                      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  Edge Functions (OG Image Generation)                                │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
                    ▼                 ▼                 ▼
┌───────────────────────┐ ┌───────────────────┐ ┌───────────────────────────┐
│    SUPABASE           │ │   ANTHROPIC API   │ │     THIRD PARTY           │
│  ┌─────────────────┐  │ │                   │ │  ┌─────────────────────┐  │
│  │  PostgreSQL     │  │ │  Claude Sonnet    │ │  │  PostHog (Analytics)│  │
│  │  (Database)     │  │ │  ├── Research     │ │  │  Sentry (Errors)    │  │
│  └─────────────────┘  │ │  ├── Generation   │ │  └─────────────────────┘  │
│  ┌─────────────────┐  │ │  └── Chat         │ │                           │
│  │  Auth           │  │ │                   │ │                           │
│  │  (OAuth/Email)  │  │ └───────────────────┘ │                           │
│  └─────────────────┘  │                       │                           │
│  ┌─────────────────┐  │                       │                           │
│  │  Storage        │  │                       │                           │
│  │  (S3-compat)    │  │                       │                           │
│  └─────────────────┘  │                       │                           │
└───────────────────────┘                       └───────────────────────────┘
```

## Tech Stack Summary

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Frontend Framework** | Next.js 14 (App Router) | Full-stack, SSR for SEO, great DX |
| **UI Components** | shadcn/ui + Tailwind CSS | Customizable, accessible, fast |
| **State Management** | Zustand | Simple, TypeScript-friendly |
| **Rich Text Editor** | Tiptap | Extensible, React-native |
| **Database** | PostgreSQL (Supabase) | Relational, RLS, real-time ready |
| **Authentication** | Supabase Auth | Built-in OAuth, session management |
| **File Storage** | Supabase Storage | S3-compatible, integrated auth |
| **AI** | Claude API (claude-sonnet-4-20250514) | Best quality/speed/cost balance |
| **Hosting** | Vercel | Seamless Next.js deployment |
| **Analytics** | PostHog | Open source, generous free tier |
| **Error Tracking** | Sentry | Industry standard |

## Data Flow

### Authentication Flow
```
User → Login Page → Supabase Auth → JWT Cookie → Middleware → Protected Routes
                          │
                          ▼
                    profiles table
                    (auto-created on signup)
```

### Case Study Creation Flow
```
1. Input Wizard
   User → Questions (4 steps) → Zustand Store → localStorage (backup)
                                      │
                                      ▼
2. Research Generation
   Store Data → /api/ai/research → Claude API → Research Output
                                      │
                                      ▼
3. Research Discussion (Optional)
   Chat Messages → /api/ai/chat → Claude API (streaming) → UI
                                      │
                                      ▼
4. Case Study Generation
   Research + Chat → /api/ai/generate → Claude API → Sections
                                      │
                                      ▼
5. Editing
   Tiptap Editor → Auto-save → case_studies.content (JSONB)
                                      │
                                      ▼
6. Publishing
   Publish Toggle → status: 'published' → Public URL Active
```

### Public Page Rendering
```
Request: /{username}/{slug}
           │
           ▼
    Middleware (no auth needed)
           │
           ▼
    Server Component
           │
           ├── Query: profiles.username + case_studies.slug
           │
           ├── If not found or not published → 404
           │
           └── Render: SSR with SEO meta tags
                   │
                   └── Brand CSS variables applied
```

## Database Schema

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           SUPABASE POSTGRESQL                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  auth.users (managed by Supabase)                                       │
│  ├── id (uuid) PK                                                       │
│  ├── email                                                              │
│  └── ...                                                                │
│       │                                                                 │
│       │ 1:1                                                             │
│       ▼                                                                 │
│  public.profiles                                                        │
│  ├── id (uuid) PK FK → auth.users                                       │
│  ├── full_name (text)                                                   │
│  ├── username (text) UNIQUE                                             │
│  ├── avatar_url (text)                                                  │
│  ├── created_at (timestamptz)                                           │
│  └── updated_at (timestamptz)                                           │
│       │                                                                 │
│       │ 1:N                                                             │
│       ▼                                                                 │
│  public.case_studies                                                    │
│  ├── id (uuid) PK                                                       │
│  ├── user_id (uuid) FK → auth.users                                     │
│  ├── title (text)                                                       │
│  ├── slug (text) UNIQUE per user                                        │
│  ├── status (enum: draft, published, archived)                          │
│  ├── content (jsonb) → CaseStudyContent                                 │
│  ├── research (jsonb) → ResearchData                                    │
│  ├── published_at (timestamptz)                                         │
│  ├── created_at (timestamptz)                                           │
│  └── updated_at (timestamptz)                                           │
│       │                                                                 │
│       │ 1:1                                                             │
│       ▼                                                                 │
│  public.brand_settings                                                  │
│  ├── id (uuid) PK                                                       │
│  ├── user_id (uuid) FK → auth.users UNIQUE                              │
│  ├── logo_url (text)                                                    │
│  ├── primary_color (text) default '#4F46E5'                             │
│  ├── secondary_color (text) default '#64748B'                           │
│  ├── accent_color (text) default '#F59E0B'                              │
│  ├── settings (jsonb)                                                   │
│  ├── created_at (timestamptz)                                           │
│  └── updated_at (timestamptz)                                           │
│                                                                         │
│  storage.objects (managed by Supabase)                                  │
│  └── bucket: 'assets'                                                   │
│      └── {user_id}/brand/logo.{ext}                                     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

## API Structure

### API Routes
```
/api/
├── auth/
│   └── callback/
│       └── route.ts          # OAuth callback handler
├── ai/
│   ├── research/
│   │   └── route.ts          # POST: Generate research
│   ├── chat/
│   │   └── route.ts          # POST: Chat (streaming)
│   ├── generate/
│   │   └── route.ts          # POST: Generate case study
│   └── regenerate/
│       └── route.ts          # POST: Regenerate section
└── og/
    └── [username]/
        └── [slug]/
            └── route.tsx     # GET: OG image generation
```

### Server Actions
```
lib/actions/
├── auth.ts
│   └── signOut()
├── profile.ts
│   ├── updateProfile(formData)
│   └── updateUsername(username)
├── case-studies.ts
│   ├── getCaseStudies()
│   ├── createCaseStudy(title)
│   ├── saveCaseStudyContent(id, content)
│   └── getCaseStudyContent(id)
├── brand.ts
│   ├── getBrandSettings()
│   ├── saveBrandSettings(settings)
│   ├── uploadLogo(formData)
│   └── removeLogo()
└── sharing.ts
    ├── publishCaseStudy(id)
    ├── unpublishCaseStudy(id)
    └── updateSlug(id, slug)
```

## File Structure

```
casestudygenerator/
├── .planning/                    # GSD planning documentation
│   ├── PROJECT.md
│   ├── REQUIREMENTS.md
│   ├── ROADMAP.md
│   ├── STATE.md
│   ├── ARCHITECTURE.md
│   └── phase-{N}-{name}/
│       ├── CONTEXT.md
│       ├── RESEARCH.md
│       ├── PLAN.md
│       └── SUMMARY.md
│
├── app/
│   ├── (auth)/                   # Auth route group (centered layout)
│   │   ├── layout.tsx
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   │
│   ├── (dashboard)/              # Protected route group
│   │   ├── layout.tsx            # Sidebar + header layout
│   │   ├── dashboard/page.tsx
│   │   ├── case-studies/
│   │   │   ├── page.tsx          # List
│   │   │   ├── new/              # Creation wizard
│   │   │   │   ├── page.tsx
│   │   │   │   └── research/page.tsx
│   │   │   └── [id]/
│   │   │       ├── edit/page.tsx # Editor
│   │   │       └── preview/page.tsx
│   │   └── settings/
│   │       ├── page.tsx          # Profile settings
│   │       └── branding/page.tsx
│   │
│   ├── [username]/               # Public routes
│   │   └── [slug]/
│   │       ├── page.tsx          # Public case study
│   │       └── not-found.tsx
│   │
│   ├── api/                      # API routes
│   │   ├── auth/callback/route.ts
│   │   ├── ai/
│   │   │   ├── research/route.ts
│   │   │   ├── chat/route.ts
│   │   │   ├── generate/route.ts
│   │   │   └── regenerate/route.ts
│   │   └── og/[username]/[slug]/route.tsx
│   │
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Landing page
│   ├── error.tsx
│   ├── not-found.tsx
│   ├── robots.ts
│   └── sitemap.ts
│
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── layout/                   # Header, sidebar, footer
│   ├── auth/                     # Login forms, OAuth buttons
│   ├── wizard/                   # Wizard container, progress
│   ├── case-study/
│   │   ├── editor/               # Tiptap editor components
│   │   └── preview/              # Preview components
│   ├── brand/                    # Logo upload, color picker
│   ├── sharing/                  # Share dialog, publish toggle
│   ├── public/                   # Public page components
│   └── skeletons/                # Loading skeletons
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser client
│   │   ├── server.ts             # Server client
│   │   └── middleware.ts         # Auth middleware
│   ├── ai/
│   │   ├── client.ts             # Anthropic client
│   │   ├── prompts.ts            # Prompt templates
│   │   ├── research.ts           # Research generation
│   │   ├── generate.ts           # Case study generation
│   │   └── errors.ts             # Error handling
│   ├── actions/                  # Server actions
│   ├── hooks/                    # Custom React hooks
│   ├── stores/                   # Zustand stores
│   ├── validations/              # Zod schemas
│   ├── brand/                    # Color utilities
│   ├── sharing/                  # Slug utilities
│   ├── export/                   # Markdown export
│   ├── analytics/                # PostHog
│   └── utils.ts                  # General utilities
│
├── types/
│   ├── supabase.ts               # Generated DB types
│   ├── case-study.ts             # Case study types
│   └── brand.ts                  # Brand types
│
├── styles/
│   ├── globals.css               # Global styles
│   └── brand-variables.css       # Brand CSS variables
│
├── public/
│   ├── favicon.ico
│   └── apple-touch-icon.png
│
├── supabase/
│   ├── migrations/               # Database migrations
│   └── config.toml
│
├── __tests__/                    # Unit tests
├── e2e/                          # E2E tests
│
├── .env.local                    # Environment variables
├── .env.local.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
├── playwright.config.ts
├── vercel.json
└── package.json
```

## Security Model

### Row Level Security (RLS)

```sql
-- Users can only access their own data
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- Case studies: own access + public for published
create policy "Users can view own case studies"
  on public.case_studies for select
  using (auth.uid() = user_id);

create policy "Anyone can view published case studies"
  on public.case_studies for select
  using (status = 'published');

-- Storage: users can only access own folder
create policy "Users can upload to own folder"
  on storage.objects for insert
  with check (auth.uid()::text = (storage.foldername(name))[1]);
```

### Authentication Flow

1. **Sign Up**: Email/password or Google OAuth
2. **Session**: JWT stored in httpOnly cookie
3. **Middleware**: Validates session on protected routes
4. **Refresh**: Automatic token refresh

### API Security

- All API routes validate authentication
- Rate limiting on AI endpoints
- Input validation with Zod
- CORS configured for production domain

## Scaling Considerations

### Current Architecture (MVP)
- Single Vercel deployment
- Supabase managed database
- No caching layer

### Future Scaling Options
- **Database**: Supabase handles scaling automatically
- **AI Costs**: Implement usage limits per user
- **CDN**: Vercel Edge for static assets
- **Caching**: Add Redis for frequent queries (if needed)
- **Workers**: Background jobs for heavy processing (if needed)
