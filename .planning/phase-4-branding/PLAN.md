# Phase 4: Brand Integration - Implementation Plan

## Overview
2 atomic plans covering: Brand Settings UI, Brand Application

---

## Plan 4.1: Brand Settings UI

<task type="auto">
  <n>Create Logo Upload Component</n>
  <files>
    - components/brand/logo-upload.tsx (create)
    - lib/actions/brand.ts (create)
    - types/brand.ts (create)
  </files>
  <action>
    1. Create types/brand.ts:
       - BrandSettings interface
       - BrandDisplaySettings interface
       - DEFAULT_BRAND constant
       - LOGO_SIZE_MAP constant
       - See RESEARCH.md for full types

    2. Create lib/actions/brand.ts:
       - getBrandSettings() - fetches user's brand settings
       - saveBrandSettings(settings) - upserts brand settings
       - uploadLogo(formData) - uploads logo to storage
       - removeLogo() - removes logo from storage
       - See RESEARCH.md for implementations

    3. Create components/brand/logo-upload.tsx:
       - File input hidden, triggered by button
       - Drag and drop zone
       - Preview of current logo (80x80)
       - Upload button with loading state
       - Remove button (if logo exists)
       - Error display for failed uploads
       - File validation (type, size)
       - See RESEARCH.md for implementation
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Navigate to /settings/branding
    # 2. Upload a PNG logo
    # 3. Logo preview shows
    # 4. Check Supabase Storage -> file exists
    # 5. Click Remove -> logo removed
    # 6. Try uploading > 2MB file -> error shown
    # 7. Try uploading .txt file -> error shown
    ```
  </verify>
  <done>
    - Logo upload works with validation
    - Preview shows uploaded logo
    - Remove deletes from storage
    - Error handling for invalid files
    - Loading states during upload
  </done>
</task>

<task type="auto">
  <n>Create Color Picker Components</n>
  <files>
    - components/brand/color-picker-field.tsx (create)
    - components/brand/color-presets.tsx (create)
    - lib/brand/colors.ts (create)
    - lib/validations/brand.ts (create)
  </files>
  <action>
    1. Install react-colorful:
       ```bash
       npm install react-colorful
       ```

    2. Create lib/brand/colors.ts:
       - hexToRgb(hex) - converts hex to RGB
       - getLuminance(hex) - calculates luminance
       - getContrastRatio(hex1, hex2) - contrast ratio
       - checkAccessibility(foreground, background) - AA/AAA check
       - See RESEARCH.md for implementations

    3. Create lib/validations/brand.ts:
       - brandSettingsSchema with Zod
       - HEX color validation regex
       - Settings object validation

    4. Create components/brand/color-picker-field.tsx:
       - Label and description
       - Color swatch button (triggers popover)
       - HexColorPicker in popover
       - HexColorInput for manual entry
       - Contrast warning if poor accessibility
       - See RESEARCH.md for implementation

    5. Create components/brand/color-presets.tsx:
       - Grid of preset color combinations
       - Popular brand color schemes
       - Click to apply preset
       - "Your recent colors" (stored in localStorage)
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Navigate to branding settings
    # 2. Click color swatch -> picker opens
    # 3. Select color -> swatch updates
    # 4. Type HEX manually -> works
    # 5. Select light color -> contrast warning shows
    # 6. Click preset -> all colors update
    ```
  </verify>
  <done>
    - Color picker opens in popover
    - Color selection updates in real-time
    - Manual HEX input works
    - Contrast warnings display
    - Presets apply correctly
  </done>
</task>

<task type="auto">
  <n>Create Brand Settings Page</n>
  <files>
    - app/(dashboard)/settings/branding/page.tsx (create)
    - components/brand/brand-settings-form.tsx (create)
    - components/brand/brand-preview.tsx (create)
    - app/(dashboard)/settings/page.tsx (modify)
  </files>
  <action>
    1. Update app/(dashboard)/settings/page.tsx:
       - Add tabs navigation: Profile | Branding
       - Redirect to /settings/profile by default
       - Or use tab components with content switching

    2. Create components/brand/brand-preview.tsx:
       - Mini case study preview card
       - Shows logo in header
       - Sample heading with primary color
       - Sample text with secondary color
       - Accent color bar
       - Updates in real-time with color changes

    3. Create components/brand/brand-settings-form.tsx:
       - Loads current brand settings
       - Logo upload section
       - Three color picker fields (Primary, Secondary, Accent)
       - Color presets section
       - Live preview component
       - Reset to defaults button
       - Save button with loading state
       - Success/error feedback

    4. Create app/(dashboard)/settings/branding/page.tsx:
       - Page title: "Brand Settings"
       - Description text
       - BrandSettingsForm component
       - Loading skeleton while fetching
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Navigate to /settings
    # 2. Click "Branding" tab
    # 3. See brand settings form
    # 4. Upload logo -> preview updates
    # 5. Change colors -> preview updates
    # 6. Click Save -> settings saved
    # 7. Refresh page -> settings persist
    # 8. Click Reset -> defaults restore
    ```
  </verify>
  <done>
    - Settings tabs work
    - Brand form loads with current settings
    - Logo upload integrated
    - Color pickers integrated
    - Preview updates in real-time
    - Save persists to database
    - Reset restores defaults
  </done>
</task>

---

## Plan 4.2: Brand Application

<task type="auto">
  <n>Create Branded Wrapper Component</n>
  <files>
    - components/case-study/preview/branded-wrapper.tsx (create)
    - styles/brand-variables.css (create)
    - components/case-study/preview/case-study-preview.tsx (modify)
  </files>
  <action>
    1. Create styles/brand-variables.css:
       - Define CSS custom properties for brand colors
       - Default values matching DEFAULT_BRAND
       - Selectors for all branded elements:
         - Headings (h2, h3)
         - Links
         - Bullet points
         - Metadata text
         - Accent bars/borders
       - See RESEARCH.md for CSS structure

    2. Create components/case-study/preview/branded-wrapper.tsx:
       - Props: brand (BrandSettings), children
       - Applies CSS variables via inline style
       - Wraps children with branded class
       - Handles missing brand (uses defaults)
       - Optional logo display in header

    3. Update components/case-study/preview/case-study-preview.tsx:
       - Wrap content with BrandedWrapper
       - Pass brand settings to wrapper
       - Add logo display if brand.show_logo_in_header
       - Header section with logo + title
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Create case study with content
    # 2. Set brand colors in settings
    # 3. View case study preview
    # 4. Headings show primary color
    # 5. Metadata shows secondary color
    # 6. Logo appears in header (if set)
    # 7. Change brand colors -> preview updates
    ```
  </verify>
  <done>
    - CSS variables system works
    - BrandedWrapper applies styles
    - Preview reflects brand colors
    - Logo displays in header
    - Falls back to defaults gracefully
  </done>
</task>

<task type="auto">
  <n>Integrate Brand with Editor and Export</n>
  <files>
    - components/case-study/editor/case-study-editor.tsx (modify)
    - lib/export/markdown.ts (modify)
    - lib/hooks/use-brand.ts (create)
  </files>
  <action>
    1. Create lib/hooks/use-brand.ts:
       - useBrand() hook
       - Fetches and caches brand settings
       - Returns brand settings and loading state
       - Refreshes on settings change

    2. Update components/case-study/editor/case-study-editor.tsx:
       - Fetch brand settings via useBrand
       - Pass to preview panel
       - Show brand indicator in header
       - Link to brand settings if not configured

    3. Update lib/export/markdown.ts:
       - Add brand metadata to frontmatter
       - Include logo URL (if set)
       - Include color values
       - Optional: Add brand CSS as comment

    4. Add brand to case study data:
       - When generating public URL, include brand
       - Store brand snapshot with published case study
       - (Prevents published page from changing if brand updates)
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Set brand colors
    # 2. Open case study editor
    # 3. Inline preview shows brand colors
    # 4. Export to Markdown
    # 5. Check frontmatter includes brand metadata
    # 6. Publish case study
    # 7. Change brand colors
    # 8. Published page still has old colors (snapshot)
    ```
  </verify>
  <done>
    - Editor preview shows brand
    - useBrand hook works
    - Export includes brand metadata
    - Published case studies snapshot brand
    - Brand changes don't affect published
  </done>
</task>

---

## Wave Execution Strategy

### Wave 1 (Parallel)
- Task: Create Logo Upload Component
- Task: Create Color Picker Components

### Wave 2 (Sequential after Wave 1)
- Task: Create Brand Settings Page

### Wave 3 (Sequential after Wave 2)
- Task: Create Branded Wrapper Component

### Wave 4 (Sequential after Wave 3)
- Task: Integrate Brand with Editor and Export

---

## Git Commit Strategy

```
feat(phase-4): create logo upload component
feat(phase-4): create color picker components
feat(phase-4): create brand settings page
feat(phase-4): create branded wrapper component
feat(phase-4): integrate brand with editor and export
docs(phase-4): complete phase 4 summary
```
