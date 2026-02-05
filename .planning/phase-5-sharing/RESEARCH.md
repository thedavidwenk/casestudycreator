# Phase 5: URL & Sharing - Technical Research

## Technology Decisions

### Routing Strategy

**Next.js Dynamic Routes**
```
app/
├── [username]/
│   └── [slug]/
│       └── page.tsx    # Public case study page
```

**Route Resolution**
1. Request: `/johndoe/checkout-redesign`
2. Next.js catches `[username]` and `[slug]`
3. Page fetches case study by username + slug
4. If not found or not published: 404

### Server-Side Rendering

**Why SSR for Public Pages?**
- SEO requires server-rendered meta tags
- Social sharing needs OG tags in initial HTML
- Better performance (no loading state for content)

**Implementation**
```typescript
// app/[username]/[slug]/page.tsx
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

interface Props {
  params: { username: string; slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const caseStudy = await getCaseStudyBySlug(params.username, params.slug);

  if (!caseStudy || caseStudy.status !== 'published') {
    return { title: 'Not Found' };
  }

  return {
    title: `${caseStudy.title} | ${caseStudy.author.name}'s Portfolio`,
    description: extractDescription(caseStudy.content.overview),
    openGraph: {
      title: caseStudy.title,
      description: extractDescription(caseStudy.content.overview),
      type: 'article',
      url: `https://app.casestudygen.com/${params.username}/${params.slug}`,
      images: [{ url: caseStudy.og_image || '/default-og.png' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: caseStudy.title,
      description: extractDescription(caseStudy.content.overview),
      images: [caseStudy.og_image || '/default-og.png'],
    },
  };
}

export default async function PublicCaseStudyPage({ params }: Props) {
  const caseStudy = await getCaseStudyBySlug(params.username, params.slug);

  if (!caseStudy || caseStudy.status !== 'published') {
    notFound();
  }

  return <PublicCaseStudy caseStudy={caseStudy} />;
}
```

### OG Image Generation

**Using Vercel OG**
```typescript
// app/api/og/[username]/[slug]/route.tsx
import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(
  request: Request,
  { params }: { params: { username: string; slug: string } }
) {
  const caseStudy = await getCaseStudyBySlug(params.username, params.slug);

  if (!caseStudy) {
    return new Response('Not found', { status: 404 });
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: caseStudy.brand?.primary_color || '#4F46E5',
          padding: '40px',
        }}
      >
        {caseStudy.brand?.logo_url && (
          <img
            src={caseStudy.brand.logo_url}
            alt=""
            width={80}
            height={80}
            style={{ marginBottom: '20px' }}
          />
        )}
        <div
          style={{
            fontSize: 48,
            fontWeight: 'bold',
            color: 'white',
            textAlign: 'center',
            maxWidth: '80%',
          }}
        >
          {caseStudy.title}
        </div>
        <div
          style={{
            fontSize: 24,
            color: 'rgba(255,255,255,0.8)',
            marginTop: '16px',
          }}
        >
          {caseStudy.author.name} • {caseStudy.metadata.role}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
```

## Data Structures

### Database Extensions

```sql
-- Add username to profiles
alter table public.profiles
  add column username text unique;

-- Create index for fast lookups
create index idx_profiles_username on public.profiles(username);

-- Add slug index for case studies
create index idx_case_studies_slug on public.case_studies(user_id, slug);

-- Add published_at if not exists
alter table public.case_studies
  add column if not exists published_at timestamptz;
```

### TypeScript Types

```typescript
// types/sharing.ts

export interface PublicCaseStudy {
  id: string;
  title: string;
  slug: string;
  content: CaseStudyContent;
  brand: BrandSettings | null;
  author: {
    name: string;
    username: string;
    avatar_url: string | null;
  };
  metadata: {
    company?: string;
    role: string;
    timeline: {
      start: string;
      end?: string;
      isOngoing: boolean;
    };
  };
  published_at: string;
}

export interface ShareSettings {
  slug: string;
  isPublished: boolean;
  publicUrl: string;
}
```

### Query Functions

```typescript
// lib/queries/case-studies.ts

export async function getCaseStudyBySlug(
  username: string,
  slug: string
): Promise<PublicCaseStudy | null> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('case_studies')
    .select(`
      id,
      title,
      slug,
      content,
      status,
      published_at,
      profiles!inner (
        full_name,
        username,
        avatar_url
      ),
      brand_settings (
        logo_url,
        primary_color,
        secondary_color,
        accent_color
      )
    `)
    .eq('profiles.username', username)
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    title: data.title,
    slug: data.slug,
    content: data.content,
    brand: data.brand_settings,
    author: {
      name: data.profiles.full_name,
      username: data.profiles.username,
      avatar_url: data.profiles.avatar_url,
    },
    metadata: data.content.metadata,
    published_at: data.published_at,
  };
}
```

## File Structure

```
app/
├── [username]/
│   └── [slug]/
│       └── page.tsx              # Public case study page
├── api/
│   └── og/
│       └── [username]/
│           └── [slug]/
│               └── route.tsx     # OG image generation

components/
├── public/
│   ├── public-case-study.tsx     # Main public page component
│   ├── public-header.tsx         # Header with logo/author
│   └── public-footer.tsx         # Footer with attribution
├── sharing/
│   ├── share-dialog.tsx          # Share settings dialog
│   ├── publish-toggle.tsx        # Publish/unpublish toggle
│   ├── slug-editor.tsx           # Edit URL slug
│   └── copy-url-button.tsx       # Copy URL to clipboard

lib/
├── sharing/
│   ├── slug.ts                   # Slug generation utilities
│   └── meta.ts                   # Meta tag helpers
└── actions/
    └── sharing.ts                # Server actions
```

## Server Actions

```typescript
// lib/actions/sharing.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function publishCaseStudy(caseStudyId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  // Verify ownership
  const { data: caseStudy } = await supabase
    .from('case_studies')
    .select('*')
    .eq('id', caseStudyId)
    .eq('user_id', user.id)
    .single();

  if (!caseStudy) throw new Error('Case study not found');

  // Validate content is complete
  const content = caseStudy.content as CaseStudyContent;
  const incompleteSections = content.sections.filter(
    (s) => !s.content || s.content.length < 50
  );

  if (incompleteSections.length > 0) {
    throw new Error(`Incomplete sections: ${incompleteSections.map(s => s.title).join(', ')}`);
  }

  // Publish
  const { error } = await supabase
    .from('case_studies')
    .update({
      status: 'published',
      published_at: new Date().toISOString(),
    })
    .eq('id', caseStudyId);

  if (error) throw error;

  revalidatePath(`/${user.username}/${caseStudy.slug}`);
  return { success: true };
}

export async function unpublishCaseStudy(caseStudyId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  const { error } = await supabase
    .from('case_studies')
    .update({ status: 'draft', published_at: null })
    .eq('id', caseStudyId)
    .eq('user_id', user.id);

  if (error) throw error;

  return { success: true };
}

export async function updateSlug(caseStudyId: string, newSlug: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  // Validate slug format
  const slugRegex = /^[a-z0-9-]+$/;
  if (!slugRegex.test(newSlug)) {
    throw new Error('Invalid slug format');
  }

  // Check uniqueness
  const { data: existing } = await supabase
    .from('case_studies')
    .select('id')
    .eq('user_id', user.id)
    .eq('slug', newSlug)
    .neq('id', caseStudyId)
    .single();

  if (existing) {
    throw new Error('Slug already in use');
  }

  const { error } = await supabase
    .from('case_studies')
    .update({ slug: newSlug })
    .eq('id', caseStudyId)
    .eq('user_id', user.id);

  if (error) throw error;

  return { success: true };
}
```

## Slug Utilities

```typescript
// lib/sharing/slug.ts

const RESERVED_SLUGS = ['settings', 'edit', 'new', 'delete', 'api', 'admin'];

export function generateSlug(title: string): string {
  let slug = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 60);

  // Remove trailing hyphen
  slug = slug.replace(/-$/, '');

  return slug;
}

export function validateSlug(slug: string): { valid: boolean; error?: string } {
  if (slug.length < 3) {
    return { valid: false, error: 'Slug must be at least 3 characters' };
  }

  if (slug.length > 60) {
    return { valid: false, error: 'Slug must be 60 characters or less' };
  }

  if (!/^[a-z0-9-]+$/.test(slug)) {
    return { valid: false, error: 'Slug can only contain lowercase letters, numbers, and hyphens' };
  }

  if (RESERVED_SLUGS.includes(slug)) {
    return { valid: false, error: 'This slug is reserved' };
  }

  return { valid: true };
}

export async function generateUniqueSlug(
  title: string,
  userId: string,
  excludeId?: string
): Promise<string> {
  const baseSlug = generateSlug(title);
  let slug = baseSlug;
  let counter = 1;

  const supabase = createClient();

  while (true) {
    const query = supabase
      .from('case_studies')
      .select('id')
      .eq('user_id', userId)
      .eq('slug', slug);

    if (excludeId) {
      query.neq('id', excludeId);
    }

    const { data } = await query.single();

    if (!data) break;

    counter++;
    slug = `${baseSlug}-${counter}`;
  }

  return slug;
}
```

## Components

### Share Dialog

```typescript
// components/sharing/share-dialog.tsx
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Copy, ExternalLink, Check } from 'lucide-react';
import { publishCaseStudy, unpublishCaseStudy, updateSlug } from '@/lib/actions/sharing';

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseStudy: {
    id: string;
    slug: string;
    status: 'draft' | 'published';
  };
  username: string;
}

export function ShareDialog({ open, onOpenChange, caseStudy, username }: ShareDialogProps) {
  const [isPublished, setIsPublished] = useState(caseStudy.status === 'published');
  const [slug, setSlug] = useState(caseStudy.slug);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const publicUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/${username}/${slug}`;

  const handlePublishToggle = async () => {
    setIsLoading(true);
    try {
      if (isPublished) {
        await unpublishCaseStudy(caseStudy.id);
      } else {
        await publishCaseStudy(caseStudy.id);
      }
      setIsPublished(!isPublished);
    } catch (error) {
      // Show error toast
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share Settings</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Publish</p>
              <p className="text-sm text-muted-foreground">
                Make this case study publicly accessible
              </p>
            </div>
            <Switch
              checked={isPublished}
              onCheckedChange={handlePublishToggle}
              disabled={isLoading}
            />
          </div>

          {isPublished && (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium">Public URL</label>
                <div className="flex gap-2">
                  <Input value={publicUrl} readOnly className="font-mono text-sm" />
                  <Button variant="outline" size="icon" onClick={handleCopy}>
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                  <Button variant="outline" size="icon" asChild>
                    <a href={publicUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              </div>

              <SlugEditor
                slug={slug}
                onSlugChange={setSlug}
                caseStudyId={caseStudy.id}
              />
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

## Dependencies

```json
{
  "dependencies": {
    // No new dependencies needed
    // Using Next.js built-in features
  }
}
```

## Integration Points

### With Phase 1 (Infrastructure)
- Uses profiles.username for URL
- Uses case_studies table

### With Phase 3 (Generator)
- Renders content from case_studies.content
- Uses same preview components

### With Phase 4 (Branding)
- Public page applies brand settings
- OG image uses brand colors

### With Phase 6 (Polish)
- Analytics integration for page views
- Performance optimization
