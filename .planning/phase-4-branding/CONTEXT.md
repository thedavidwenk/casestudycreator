# Phase 4: Brand Integration - Context & Design Decisions

## Overview
This phase enables users to upload their brand assets (logo, colors) and apply them to case study outputs for consistent personal branding.

## Feature Scope (V1)

### Included
- Logo upload (PNG, SVG, JPG)
- Primary color picker
- Secondary color picker
- Accent color picker
- Apply brand to case study preview
- Brand settings persistence

### Excluded (V2)
- Font upload/selection
- Full brand guidelines PDF upload
- AI extraction from brand assets
- Multiple brand presets

## User Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  SETTINGS > BRANDING                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  LOGO                                                    │   │
│  │  ┌──────────┐                                           │   │
│  │  │   📷     │  [Upload Logo]  [Remove]                  │   │
│  │  │  logo    │                                           │   │
│  │  └──────────┘                                           │   │
│  │  Recommended: 200x200px, PNG or SVG                     │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  COLORS                                                  │   │
│  │                                                          │   │
│  │  Primary        Secondary       Accent                   │   │
│  │  ┌────────┐    ┌────────┐      ┌────────┐              │   │
│  │  │ #4F46E5│    │ #64748B│      │ #F59E0B│              │   │
│  │  └────────┘    └────────┘      └────────┘              │   │
│  │                                                          │   │
│  │  [Reset to Defaults]                                     │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  PREVIEW                                                 │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │ [Logo]  Sample Case Study Title                    │  │   │
│  │  │ ─────────────────────────────────────────────────  │  │   │
│  │  │ Overview                                           │  │   │
│  │  │ Sample text showing how your brand colors will...  │  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  [Save Changes]                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Design Decisions

### Logo Upload

**Requirements**
- Supported formats: PNG, JPG, JPEG, SVG, WebP
- Max file size: 2MB
- Recommended dimensions: 200x200px (will be displayed at various sizes)
- Aspect ratio: Square preferred, will be contained

**Processing**
- Client-side validation before upload
- Store original file in Supabase Storage
- Generate thumbnail for settings preview
- No server-side processing in V1

**Display Contexts**
- Settings page: 80x80px preview
- Case study header: 40x40px or 60x60px
- Public page: variable based on template
- Export: linked URL or embedded (V2)

### Color Picker

**Color Slots**
| Slot | Default | Usage |
|------|---------|-------|
| Primary | #4F46E5 (Indigo) | Headings, links, buttons |
| Secondary | #64748B (Slate) | Subtext, borders |
| Accent | #F59E0B (Amber) | Highlights, CTAs |

**Picker Component**
- Use shadcn/ui compatible color picker
- Show HEX input for precision
- Color swatch with current selection
- Preset suggestions (common brand colors)
- Contrast warning if poor accessibility

**Validation**
- Valid HEX format required
- Check contrast ratio for text colors
- Warn but don't block poor combinations

### Brand Application

**Case Study Header**
```
┌────────────────────────────────────────────────────────────┐
│ [Logo]  PROJECT TITLE                                      │
│         Company Name • Role • Timeline                      │
├────────────────────────────────────────────────────────────┤
│ ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬ (accent color bar)        │
└────────────────────────────────────────────────────────────┘
```

**Content Styling**
- H2 headings: Primary color
- Links: Primary color
- Bullet points: Secondary color
- Pull quotes border: Accent color
- Metadata text: Secondary color

**Preview Responsiveness**
- Desktop: Full branded preview
- Tablet: Scaled preview
- Mobile: Simplified preview card

### Storage Structure

**File Storage**
```
/users/{user_id}/
  /brand/
    logo.{ext}
    logo-thumb.{ext}  (generated)
```

**Database**
```typescript
// brand_settings table
{
  user_id: uuid,
  logo_url: string | null,
  primary_color: string,    // HEX
  secondary_color: string,  // HEX
  accent_color: string,     // HEX
  settings: {
    logo_size: 'small' | 'medium' | 'large',
    show_logo_in_header: boolean,
  }
}
```

## Edge Cases

### Logo Upload
- **File too large**: Client-side error before upload
- **Invalid format**: Reject with supported formats list
- **Upload fails**: Show retry option
- **Logo deleted**: Gracefully fall back to no logo
- **Corrupt image**: Validate can be displayed before saving

### Color Selection
- **Invalid HEX entered**: Revert to previous or show error
- **Colors match background**: Contrast warning
- **Primary = Secondary**: Allow but warn about distinction
- **Copy/paste color**: Support paste in input

### Brand Application
- **No brand set**: Use default application styling
- **Partial brand (logo only)**: Use defaults for colors
- **Brand loads slowly**: Show placeholder, then transition

## Constraints

### Performance
- Logo upload < 3s
- Color picker responsive (no lag)
- Preview updates < 500ms
- Settings save < 1s

### Accessibility
- Color contrast warnings
- Alt text for logo
- Color picker keyboard accessible
- Preview readable by screen readers

### File Storage
- Max 2MB per logo
- Cleanup old logos on replace
- Public URLs for published case studies
