# Phase 6: Polish & Launch - Technical Research

## Technology Decisions

### Analytics

**Options Evaluated**
| Tool | Pros | Cons | Decision |
|------|------|------|----------|
| PostHog | Open source, self-hostable, generous free tier | Newer | **Selected** |
| Mixpanel | Powerful, established | Expensive at scale | Rejected |
| Plausible | Privacy-focused | Limited event tracking | Rejected |
| Google Analytics | Free, comprehensive | Privacy concerns, complex | Rejected |

**PostHog Setup**
```typescript
// lib/analytics/posthog.ts
import posthog from 'posthog-js';

export function initAnalytics() {
  if (typeof window !== 'undefined') {
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
      loaded: (posthog) => {
        if (process.env.NODE_ENV === 'development') {
          posthog.debug();
        }
      },
    });
  }
}

export function identify(userId: string, properties?: Record<string, any>) {
  posthog.identify(userId, properties);
}

export function track(event: string, properties?: Record<string, any>) {
  posthog.capture(event, properties);
}

export function reset() {
  posthog.reset();
}
```

### Error Tracking

**Sentry Integration**
```typescript
// lib/error-tracking/sentry.ts
import * as Sentry from '@sentry/nextjs';

export function initErrorTracking() {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 1.0,
    replaysOnErrorSampleRate: 1.0,
    integrations: [
      new Sentry.Replay({
        maskAllText: false,
        blockAllMedia: false,
      }),
    ],
  });
}

export function captureException(error: Error, context?: Record<string, any>) {
  Sentry.captureException(error, { extra: context });
}

export function setUser(user: { id: string; email?: string }) {
  Sentry.setUser(user);
}
```

## Error Boundary Implementation

```typescript
// components/error-boundary.tsx
'use client';

import { Component, ReactNode } from 'react';
import { captureException } from '@/lib/error-tracking/sentry';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    captureException(error, { componentStack: errorInfo.componentStack });
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
          <p className="text-muted-foreground mb-4">
            We've been notified and are looking into it.
          </p>
          <Button onClick={() => this.setState({ hasError: false })}>
            Try Again
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

## Loading & Empty States

### Skeleton Components

```typescript
// components/ui/skeleton.tsx (already from shadcn)
import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  );
}

// Usage: Dashboard skeleton
export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" /> {/* Welcome message */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Skeleton className="h-24" /> {/* Stat card */}
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
      <Skeleton className="h-6 w-32" /> {/* Section title */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-48" /> {/* Case study card */}
        <Skeleton className="h-48" />
      </div>
    </div>
  );
}
```

### Empty State Component

```typescript
// components/ui/empty-state.tsx
import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {icon && <div className="mb-4 text-muted-foreground">{icon}</div>}
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm mb-6">{description}</p>
      {action && (
        <Button onClick={action.onClick}>{action.label}</Button>
      )}
    </div>
  );
}

// Usage
<EmptyState
  icon={<FileText className="w-12 h-12" />}
  title="No case studies yet"
  description="Create your first case study to showcase your design work."
  action={{
    label: 'Create Case Study',
    onClick: () => router.push('/case-studies/new'),
  }}
/>
```

## Performance Optimization

### Code Splitting

```typescript
// Dynamic import for heavy components
import dynamic from 'next/dynamic';

const TiptapEditor = dynamic(
  () => import('@/components/case-study/editor/section-editor'),
  {
    loading: () => <Skeleton className="h-64" />,
    ssr: false,
  }
);

const ColorPicker = dynamic(
  () => import('@/components/brand/color-picker-field'),
  {
    loading: () => <Skeleton className="h-10 w-32" />,
  }
);
```

### Image Optimization

```typescript
// Use Next.js Image for all images
import Image from 'next/image';

<Image
  src={logoUrl}
  alt="Brand logo"
  width={80}
  height={80}
  className="rounded-lg"
  priority={false}
  placeholder="blur"
  blurDataURL="data:image/png;base64,..."
/>
```

### Bundle Analysis

```bash
# Add to package.json scripts
"analyze": "ANALYZE=true next build"

# next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer({
  // config
});
```

## Testing Strategy

### Unit Tests (Vitest)

```typescript
// __tests__/lib/sharing/slug.test.ts
import { describe, it, expect } from 'vitest';
import { generateSlug, validateSlug } from '@/lib/sharing/slug';

describe('generateSlug', () => {
  it('converts title to lowercase hyphenated slug', () => {
    expect(generateSlug('My Project Title')).toBe('my-project-title');
  });

  it('removes special characters', () => {
    expect(generateSlug('Project: A New Hope!')).toBe('project-a-new-hope');
  });

  it('truncates long titles', () => {
    const longTitle = 'A'.repeat(100);
    expect(generateSlug(longTitle).length).toBeLessThanOrEqual(60);
  });
});

describe('validateSlug', () => {
  it('accepts valid slugs', () => {
    expect(validateSlug('valid-slug-123').valid).toBe(true);
  });

  it('rejects reserved slugs', () => {
    expect(validateSlug('settings').valid).toBe(false);
  });
});
```

### E2E Tests (Playwright)

```typescript
// e2e/case-study-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Case Study Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'password');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('creates and publishes a case study', async ({ page }) => {
    // Start wizard
    await page.click('text=Create Case Study');
    await expect(page).toHaveURL(/\/case-studies\/new/);

    // Fill step 1
    await page.fill('[name="projectName"]', 'Test Project');
    await page.fill('[name="role"]', 'Lead Designer');
    await page.click('text=Continue');

    // ... fill remaining steps

    // Publish
    await page.click('text=Share');
    await page.click('[role="switch"]'); // Publish toggle
    await expect(page.locator('text=Published')).toBeVisible();
  });
});
```

## File Structure

```
lib/
├── analytics/
│   └── posthog.ts
├── error-tracking/
│   └── sentry.ts
└── testing/
    └── setup.ts

components/
├── ui/
│   ├── skeleton.tsx
│   └── empty-state.tsx
└── error-boundary.tsx

__tests__/
├── lib/
│   └── sharing/
│       └── slug.test.ts
└── components/
    └── case-study/
        └── editor.test.tsx

e2e/
├── auth.spec.ts
├── case-study-flow.spec.ts
└── public-page.spec.ts
```

## Dependencies

```json
{
  "dependencies": {
    "posthog-js": "^1.96.0",
    "@sentry/nextjs": "^7.100.0"
  },
  "devDependencies": {
    "vitest": "^1.2.0",
    "@testing-library/react": "^14.1.0",
    "@playwright/test": "^1.41.0",
    "@next/bundle-analyzer": "^14.1.0"
  }
}
```

## Lighthouse Optimization Checklist

```
Performance:
├── [ ] Enable compression (gzip/brotli)
├── [ ] Optimize images (WebP, srcset)
├── [ ] Code split routes
├── [ ] Minimize third-party scripts
├── [ ] Preconnect to required origins
├── [ ] Cache static assets
└── [ ] Defer non-critical CSS

Accessibility:
├── [ ] All images have alt text
├── [ ] Proper heading hierarchy
├── [ ] Sufficient color contrast
├── [ ] Keyboard navigation works
├── [ ] ARIA labels where needed
└── [ ] Focus indicators visible

Best Practices:
├── [ ] HTTPS everywhere
├── [ ] No console errors
├── [ ] No deprecated APIs
├── [ ] Proper CSP headers
└── [ ] No vulnerable dependencies

SEO:
├── [ ] Meta titles and descriptions
├── [ ] Canonical URLs
├── [ ] Structured data
├── [ ] Mobile-friendly
├── [ ] robots.txt
└── [ ] sitemap.xml
```

## Launch Configuration

### Environment Variables

```bash
# .env.production
NEXT_PUBLIC_SITE_URL=https://casestudygen.com
NEXT_PUBLIC_POSTHOG_KEY=phc_xxx
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com
NEXT_PUBLIC_SENTRY_DSN=https://xxx@sentry.io/xxx
```

### Vercel Configuration

```json
// vercel.json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ],
  "redirects": [
    {
      "source": "/home",
      "destination": "/",
      "permanent": true
    }
  ]
}
```
