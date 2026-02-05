# Phase 4: Brand Integration - Technical Research

## Technology Decisions

### Color Picker Component

**Options Evaluated**
| Library | Pros | Cons | Decision |
|---------|------|------|----------|
| react-colorful | Lightweight, accessible | Basic features | **Selected** |
| react-color | Feature-rich | Larger bundle | Rejected |
| @radix-ui/colors | Accessible primitives | Lower-level | Rejected |

**Why react-colorful?**
- Very small bundle (2KB)
- Accessible by default
- Works well with shadcn/ui styling
- Simple API
- No dependencies

**Implementation**
```typescript
import { HexColorPicker, HexColorInput } from 'react-colorful';

function ColorPicker({ color, onChange }: { color: string; onChange: (c: string) => void }) {
  return (
    <div className="space-y-2">
      <HexColorPicker color={color} onChange={onChange} />
      <HexColorInput
        color={color}
        onChange={onChange}
        prefixed
        className="w-full px-3 py-2 border rounded"
      />
    </div>
  );
}
```

### CSS Custom Properties for Theming

**Strategy**: Use CSS variables for brand colors, scoped to case study components.

```css
/* Applied to case study preview/public page */
.case-study-branded {
  --brand-primary: #4F46E5;
  --brand-secondary: #64748B;
  --brand-accent: #F59E0B;
}

.case-study-branded h2 {
  color: var(--brand-primary);
}

.case-study-branded a {
  color: var(--brand-primary);
}

.case-study-branded .metadata {
  color: var(--brand-secondary);
}

.case-study-branded .highlight {
  border-left-color: var(--brand-accent);
}
```

**Application**
```typescript
function BrandedCaseStudy({ brand, children }: { brand: BrandSettings; children: React.ReactNode }) {
  const style = {
    '--brand-primary': brand.primary_color,
    '--brand-secondary': brand.secondary_color,
    '--brand-accent': brand.accent_color,
  } as React.CSSProperties;

  return (
    <div className="case-study-branded" style={style}>
      {children}
    </div>
  );
}
```

## Data Structures

### TypeScript Types

```typescript
// types/brand.ts

export interface BrandSettings {
  id: string;
  user_id: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  settings: BrandDisplaySettings;
  created_at: string;
  updated_at: string;
}

export interface BrandDisplaySettings {
  logo_size: 'small' | 'medium' | 'large';
  show_logo_in_header: boolean;
}

export const DEFAULT_BRAND: Omit<BrandSettings, 'id' | 'user_id' | 'created_at' | 'updated_at'> = {
  logo_url: null,
  primary_color: '#4F46E5',
  secondary_color: '#64748B',
  accent_color: '#F59E0B',
  settings: {
    logo_size: 'medium',
    show_logo_in_header: true,
  },
};

export const LOGO_SIZE_MAP = {
  small: 32,
  medium: 48,
  large: 64,
} as const;
```

### Validation Schema

```typescript
// lib/validations/brand.ts
import { z } from 'zod';

const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

export const brandSettingsSchema = z.object({
  logo_url: z.string().url().nullable(),
  primary_color: z.string().regex(hexColorRegex, 'Invalid HEX color'),
  secondary_color: z.string().regex(hexColorRegex, 'Invalid HEX color'),
  accent_color: z.string().regex(hexColorRegex, 'Invalid HEX color'),
  settings: z.object({
    logo_size: z.enum(['small', 'medium', 'large']),
    show_logo_in_header: z.boolean(),
  }),
});
```

## File Structure

```
app/
├── (dashboard)/
│   └── settings/
│       ├── page.tsx              # Settings tabs container
│       └── branding/
│           └── page.tsx          # Branding settings tab

components/
├── brand/
│   ├── brand-settings-form.tsx   # Main form
│   ├── logo-upload.tsx           # Logo upload component
│   ├── color-picker-field.tsx    # Color picker with label
│   ├── brand-preview.tsx         # Live preview
│   └── color-presets.tsx         # Preset color suggestions
├── case-study/
│   └── preview/
│       └── branded-wrapper.tsx   # Applies brand CSS vars

lib/
├── brand/
│   ├── colors.ts                 # Color utilities
│   └── contrast.ts               # Contrast checking
└── actions/
    └── brand.ts                  # Server actions
```

## API & Server Actions

### Server Actions

```typescript
// lib/actions/brand.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { brandSettingsSchema } from '@/lib/validations/brand';

export async function getBrandSettings() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  const { data, error } = await supabase
    .from('brand_settings')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (error && error.code !== 'PGRST116') throw error; // PGRST116 = not found

  return data || null;
}

export async function saveBrandSettings(settings: z.infer<typeof brandSettingsSchema>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  const validated = brandSettingsSchema.parse(settings);

  const { data, error } = await supabase
    .from('brand_settings')
    .upsert({
      user_id: user.id,
      ...validated,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function uploadLogo(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  const file = formData.get('file') as File;
  if (!file) throw new Error('No file provided');

  // Validate file
  const validTypes = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    throw new Error('Invalid file type');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('File too large (max 2MB)');
  }

  const ext = file.name.split('.').pop();
  const path = `${user.id}/brand/logo.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('assets')
    .upload(path, file, { upsert: true });

  if (uploadError) throw uploadError;

  const { data: { publicUrl } } = supabase.storage
    .from('assets')
    .getPublicUrl(path);

  // Update brand settings with logo URL
  await supabase
    .from('brand_settings')
    .upsert({
      user_id: user.id,
      logo_url: publicUrl,
      updated_at: new Date().toISOString(),
    });

  return { url: publicUrl };
}

export async function removeLogo() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  // Remove from storage
  const { error: deleteError } = await supabase.storage
    .from('assets')
    .remove([`${user.id}/brand/logo.png`, `${user.id}/brand/logo.jpg`, `${user.id}/brand/logo.svg`]);

  // Update brand settings
  await supabase
    .from('brand_settings')
    .update({ logo_url: null })
    .eq('user_id', user.id);

  return { success: true };
}
```

## Color Utilities

```typescript
// lib/brand/colors.ts

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

export function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;

  const { r, g, b } = rgb;
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getLuminance(hex1);
  const l2 = getLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function checkAccessibility(
  foreground: string,
  background: string = '#FFFFFF'
): {
  ratio: number;
  aa: boolean;
  aaa: boolean;
} {
  const ratio = getContrastRatio(foreground, background);
  return {
    ratio: Math.round(ratio * 100) / 100,
    aa: ratio >= 4.5,
    aaa: ratio >= 7,
  };
}
```

## Component Implementations

### Logo Upload

```typescript
// components/brand/logo-upload.tsx
'use client';

import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { uploadLogo, removeLogo } from '@/lib/actions/brand';

interface LogoUploadProps {
  currentLogo: string | null;
  onUpload: (url: string) => void;
  onRemove: () => void;
}

export function LogoUpload({ currentLogo, onUpload, onRemove }: LogoUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const { url } = await uploadLogo(formData);
      onUpload(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = async () => {
    try {
      await removeLogo();
      onRemove();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Remove failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 border rounded-lg flex items-center justify-center bg-muted">
          {currentLogo ? (
            <img src={currentLogo} alt="Logo" className="w-full h-full object-contain p-2" />
          ) : (
            <ImageIcon className="w-8 h-8 text-muted-foreground" />
          )}
        </div>
        <div className="space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            onChange={handleUpload}
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
          >
            <Upload className="w-4 h-4 mr-2" />
            {isUploading ? 'Uploading...' : 'Upload Logo'}
          </Button>
          {currentLogo && (
            <Button variant="ghost" size="sm" onClick={handleRemove}>
              <X className="w-4 h-4 mr-2" />
              Remove
            </Button>
          )}
        </div>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <p className="text-sm text-muted-foreground">
        Recommended: 200x200px, PNG or SVG. Max 2MB.
      </p>
    </div>
  );
}
```

### Color Picker Field

```typescript
// components/brand/color-picker-field.tsx
'use client';

import { useState } from 'react';
import { HexColorPicker, HexColorInput } from 'react-colorful';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { checkAccessibility } from '@/lib/brand/colors';
import { AlertTriangle } from 'lucide-react';

interface ColorPickerFieldProps {
  label: string;
  description?: string;
  value: string;
  onChange: (color: string) => void;
  showContrastWarning?: boolean;
}

export function ColorPickerField({
  label,
  description,
  value,
  onChange,
  showContrastWarning = true,
}: ColorPickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const accessibility = showContrastWarning ? checkAccessibility(value) : null;

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button
            className="flex items-center gap-2 px-3 py-2 border rounded-md hover:bg-muted"
            type="button"
          >
            <div
              className="w-6 h-6 rounded border"
              style={{ backgroundColor: value }}
            />
            <span className="font-mono text-sm">{value}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3">
          <HexColorPicker color={value} onChange={onChange} />
          <div className="mt-2">
            <HexColorInput
              color={value}
              onChange={onChange}
              prefixed
              className="w-full px-3 py-2 border rounded text-sm font-mono"
            />
          </div>
        </PopoverContent>
      </Popover>

      {accessibility && !accessibility.aa && (
        <div className="flex items-center gap-2 text-sm text-amber-600">
          <AlertTriangle className="w-4 h-4" />
          Low contrast on white ({accessibility.ratio}:1). May affect readability.
        </div>
      )}
    </div>
  );
}
```

## Dependencies

```json
{
  "dependencies": {
    "react-colorful": "^5.6.1"
  }
}
```

## Integration Points

### With Phase 1 (Infrastructure)
- Uses Supabase Storage for logo files
- Uses brand_settings table from initial schema
- File upload component from Phase 1

### With Phase 3 (Generator)
- Preview component accepts brand settings
- Export can include brand metadata

### With Phase 5 (Sharing)
- Public pages apply brand styling
- Brand CSS vars used in static rendering
