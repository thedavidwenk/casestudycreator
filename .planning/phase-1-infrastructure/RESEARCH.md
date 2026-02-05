# Phase 1: Infrastructure - Technical Research

## Technology Decisions

### Next.js 14 with App Router

**Why Next.js?**
- Full-stack in single framework (reduces complexity)
- Built-in API routes (no separate backend)
- Server Components reduce client bundle
- Excellent Vercel integration
- Strong TypeScript support

**App Router vs Pages Router**
- App Router is the future direction
- Better layouts and loading states
- Server Components by default
- Parallel routes for complex UIs

**Key Patterns**
```typescript
// Server Component (default)
async function Page() {
  const data = await fetchData(); // Runs on server
  return <div>{data}</div>;
}

// Client Component (interactive)
'use client';
function Button() {
  const [state, setState] = useState();
  return <button onClick={() => setState(...)}>Click</button>;
}
```

### Supabase for Backend Services

**Why Supabase?**
- PostgreSQL (battle-tested, relational)
- Built-in auth with OAuth support
- S3-compatible storage
- Real-time subscriptions (future use)
- Generous free tier
- Self-hostable if needed later

**Auth Configuration**
```typescript
// Supabase auth with Next.js
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

// Client-side
const supabase = createClientComponentClient();
await supabase.auth.signInWithOAuth({ provider: 'google' });

// Server-side
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
const supabase = createServerComponentClient({ cookies });
const { data: { user } } = await supabase.auth.getUser();
```

**Storage Setup**
- Public bucket for published assets
- Private bucket for drafts
- RLS policies for access control

### Tailwind CSS + shadcn/ui

**Why Tailwind?**
- Utility-first speeds development
- No CSS file management
- Consistent design tokens
- Small production bundle (purged)

**Why shadcn/ui?**
- Not a component library - copy/paste components
- Full ownership and customization
- Built on Radix UI (accessibility)
- Tailwind-native styling
- No version lock-in

**Component Installation**
```bash
# Initialize shadcn
npx shadcn@latest init

# Add components as needed
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add card
npx shadcn@latest add dialog
```

## Database Schema

### ERD Diagram
```
┌─────────────────────┐       ┌─────────────────────┐
│ users               │       │ brand_settings      │
├─────────────────────┤       ├─────────────────────┤
│ id (uuid) PK        │───┐   │ id (uuid) PK        │
│ email               │   │   │ user_id FK          │──┐
│ full_name           │   │   │ logo_url            │  │
│ avatar_url          │   │   │ primary_color       │  │
│ created_at          │   │   │ secondary_color     │  │
│ updated_at          │   │   │ accent_color        │  │
└─────────────────────┘   │   │ created_at          │  │
                          │   │ updated_at          │  │
                          │   └─────────────────────┘  │
                          │                            │
                          │   ┌─────────────────────┐  │
                          │   │ case_studies        │  │
                          │   ├─────────────────────┤  │
                          └──►│ id (uuid) PK        │  │
                              │ user_id FK          │◄─┘
                              │ title               │
                              │ slug                │
                              │ status              │
                              │ content (jsonb)     │
                              │ research (jsonb)    │
                              │ published_at        │
                              │ created_at          │
                              │ updated_at          │
                              └─────────────────────┘
```

### SQL Migrations

```sql
-- 001_create_users_extension.sql
-- Note: Supabase auth.users is managed by Supabase Auth
-- We create a public profile table that syncs

create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Trigger to create profile on signup
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

```sql
-- 002_create_case_studies.sql
create type case_study_status as enum ('draft', 'published', 'archived');

create table public.case_studies (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  slug text not null,
  status case_study_status default 'draft',
  content jsonb default '{}',
  research jsonb default '{}',
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  unique(user_id, slug)
);

-- Enable RLS
alter table public.case_studies enable row level security;

-- Policies
create policy "Users can view own case studies"
  on public.case_studies for select
  using (auth.uid() = user_id);

create policy "Users can create case studies"
  on public.case_studies for insert
  with check (auth.uid() = user_id);

create policy "Users can update own case studies"
  on public.case_studies for update
  using (auth.uid() = user_id);

create policy "Users can delete own case studies"
  on public.case_studies for delete
  using (auth.uid() = user_id);

-- Public read for published
create policy "Anyone can view published case studies"
  on public.case_studies for select
  using (status = 'published');
```

```sql
-- 003_create_brand_settings.sql
create table public.brand_settings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null unique,
  logo_url text,
  primary_color text default '#4F46E5',
  secondary_color text default '#64748B',
  accent_color text default '#F59E0B',
  font_heading text default 'Inter',
  font_body text default 'Inter',
  settings jsonb default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS
alter table public.brand_settings enable row level security;

-- Policies
create policy "Users can view own brand settings"
  on public.brand_settings for select
  using (auth.uid() = user_id);

create policy "Users can upsert own brand settings"
  on public.brand_settings for insert
  with check (auth.uid() = user_id);

create policy "Users can update own brand settings"
  on public.brand_settings for update
  using (auth.uid() = user_id);
```

## File Structure

```
casestudygenerator/
├── .planning/                    # GSD planning docs
├── app/
│   ├── (auth)/                   # Auth route group
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── signup/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/              # Protected route group
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── case-studies/
│   │   │   ├── page.tsx
│   │   │   ├── new/
│   │   │   │   └── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── settings/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (public)/                 # Public route group
│   │   ├── [username]/
│   │   │   └── [slug]/
│   │   │       └── page.tsx
│   │   └── layout.tsx
│   ├── api/                      # API routes
│   │   └── auth/
│   │       └── callback/
│   │           └── route.ts
│   ├── layout.tsx
│   └── page.tsx                  # Landing page
├── components/
│   ├── ui/                       # shadcn components
│   ├── auth/
│   ├── case-study/
│   └── layout/
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   └── utils.ts
├── types/
│   ├── supabase.ts               # Generated types
│   └── index.ts
├── public/
├── supabase/
│   ├── migrations/
│   └── config.toml
├── .env.local
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

## Known Pitfalls & Solutions

### Supabase Auth with Next.js App Router

**Problem**: Cookie handling between server and client components is tricky.

**Solution**: Use `@supabase/ssr` package (replaces auth-helpers):
```typescript
// lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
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

### OAuth Redirect Handling

**Problem**: OAuth callbacks need proper URL handling.

**Solution**: Use middleware to handle auth state:
```typescript
// middleware.ts
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  // Protect dashboard routes
  if (!user && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return response;
}

export const config = {
  matcher: ['/dashboard/:path*', '/case-studies/:path*', '/settings/:path*'],
};
```

### Storage RLS

**Problem**: Storage buckets need RLS policies too.

**Solution**: Configure bucket policies in Supabase dashboard or SQL:
```sql
-- Storage policies
create policy "Users can upload to own folder"
on storage.objects for insert
with check (
  bucket_id = 'assets' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can view own uploads"
on storage.objects for select
using (
  bucket_id = 'assets' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

## Integration Points

### With Phase 2 (AI Engine)
- User ID needed for research session tracking
- Database stores research results in case_studies.research

### With Phase 3 (Generator)
- Case study content stored in case_studies.content
- Status field for draft/published states

### With Phase 4 (Branding)
- brand_settings table ready for logo/colors
- File upload infrastructure reused for logos

### With Phase 5 (Sharing)
- slug field enables pretty URLs
- published_at tracks publication time
- Public RLS policy allows unauthenticated access

## Dependencies

```json
{
  "dependencies": {
    "next": "^14.1.0",
    "@supabase/ssr": "^0.1.0",
    "@supabase/supabase-js": "^2.39.0",
    "tailwindcss": "^3.4.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0",
    "lucide-react": "^0.321.0",
    "@radix-ui/react-slot": "^1.0.2",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "@types/node": "^20.11.0",
    "@types/react": "^18.2.0",
    "supabase": "^1.136.0",
    "eslint": "^8.56.0",
    "eslint-config-next": "^14.1.0"
  }
}
```
