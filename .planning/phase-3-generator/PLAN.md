# Phase 3: Case Study Generator - Implementation Plan

## Overview
3 atomic plans covering: Content Generation, Section Editor, Export & Preview

---

## Plan 3.1: Content Generation

<task type="auto">
  <n>Define Case Study Structure and Types</n>
  <files>
    - types/case-study.ts (modify)
    - lib/ai/prompts.ts (modify)
    - lib/constants/sections.ts (create)
  </files>
  <action>
    1. Update types/case-study.ts with content types:
       - CaseStudyContent interface
       - CaseStudyMetadata interface
       - CaseStudySection interface
       - SectionType union type
       - See RESEARCH.md for full type definitions

    2. Create lib/constants/sections.ts:
       - SECTION_CONFIG object with all 7 sections
       - Each section: title, description, minLength, maxLength
       - Order: overview, challenge, approach, key_decisions, solution, results, reflection
       - Helper function: getSectionConfig(type)

    3. Update lib/ai/prompts.ts:
       - Add GENERATION_SYSTEM_PROMPT
       - Add buildGenerationPrompt function
       - Add buildRegeneratePrompt function
       - See RESEARCH.md for prompt templates
  </action>
  <verify>
    ```typescript
    // Test type definitions compile
    import { CaseStudyContent, SectionType } from '@/types/case-study';
    import { SECTION_CONFIG } from '@/lib/constants/sections';

    const section: SectionType = 'overview';
    const config = SECTION_CONFIG[section];
    console.log(config.title); // "Overview"
    ```
  </verify>
  <done>
    - All content types defined and compile
    - Section config has all 7 sections
    - Prompts ready for generation
    - Types exported and importable
  </done>
</task>

<task type="auto">
  <n>Implement Case Study Generation API</n>
  <files>
    - app/api/ai/generate/route.ts (create)
    - app/api/ai/regenerate/route.ts (create)
    - lib/ai/generate.ts (create)
    - lib/actions/case-studies.ts (modify)
  </files>
  <action>
    1. Create lib/ai/generate.ts:
       - generateCaseStudy(input, research, chatHistory): Generates all sections
       - regenerateSection(sectionType, currentContent, instruction, context)
       - parseGenerationResponse(response): Extracts JSON from AI response
       - validateSections(sections): Checks lengths and content

    2. Create app/api/ai/generate/route.ts:
       - POST endpoint for full generation
       - Validates request (caseStudyId, input, research)
       - Checks authentication
       - Calls generateCaseStudy
       - Transforms response to CaseStudyContent format
       - Saves to database
       - Returns sections or error

    3. Create app/api/ai/regenerate/route.ts:
       - POST endpoint for single section regeneration
       - Validates request (caseStudyId, sectionType, instruction)
       - Loads existing case study context
       - Calls regenerateSection
       - Updates only that section in database
       - Returns new content or error

    4. Update lib/actions/case-studies.ts:
       - Add saveCaseStudyContent(id, content) server action
       - Add getCaseStudyContent(id) server action
       - Content stored in case_studies.content JSONB column
  </action>
  <verify>
    ```bash
    # Test generation endpoint
    curl -X POST http://localhost:3000/api/ai/generate \
      -H "Content-Type: application/json" \
      -H "Cookie: [auth-cookie]" \
      -d '{"caseStudyId": "...", "input": {...}, "research": {...}}'

    # Should return all 7 sections

    # Test regeneration endpoint
    curl -X POST http://localhost:3000/api/ai/regenerate \
      -H "Content-Type: application/json" \
      -d '{"caseStudyId": "...", "sectionType": "overview", "instruction": "make it shorter"}'
    ```
  </verify>
  <done>
    - Generation endpoint returns all sections
    - Regeneration endpoint updates single section
    - Content saves to database correctly
    - Error handling for AI failures
    - Validation catches invalid responses
  </done>
</task>

<task type="auto">
  <n>Create Generation Flow UI</n>
  <files>
    - app/(dashboard)/case-studies/[id]/edit/page.tsx (create)
    - components/case-study/editor/generation-loading.tsx (create)
    - components/case-study/editor/generation-error.tsx (create)
    - lib/hooks/use-case-study-editor.ts (create)
  </files>
  <action>
    1. Create lib/hooks/use-case-study-editor.ts:
       - Zustand store for editor state
       - State: caseStudyId, content, activeSection, isDirty, isSaving, isGenerating
       - Actions: setActiveSection, updateSection, regenerateSection, save, generateAll
       - See RESEARCH.md for full implementation

    2. Create components/case-study/editor/generation-loading.tsx:
       - Full-page loading state
       - Progress indicator showing section being generated
       - Animated sections appearing one by one
       - "Generating Overview... Generating Challenge..."
       - Cancel button

    3. Create components/case-study/editor/generation-error.tsx:
       - Error message display
       - "Try Again" button
       - Option to "Edit Manually" (skip generation)
       - Details expandable for debugging

    4. Create app/(dashboard)/case-studies/[id]/edit/page.tsx:
       - Load case study from database
       - If no content, trigger generation
       - Show generation loading state
       - On complete, show editor (next tasks)
       - Handle errors with retry option
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Complete research phase -> Continue to Case Study
    # 2. See generation loading state
    # 3. Sections appear one by one
    # 4. Generation completes successfully
    # 5. If generation fails, error state shows with retry
    ```
  </verify>
  <done>
    - Editor page loads and triggers generation
    - Loading state shows progress
    - Error state allows retry
    - Content saved on successful generation
    - Can navigate to editor after generation
  </done>
</task>

---

## Plan 3.2: Section Editor

<task type="auto">
  <n>Set Up Tiptap Rich Text Editor</n>
  <files>
    - components/case-study/editor/section-editor.tsx (create)
    - components/case-study/editor/editor-toolbar.tsx (create)
    - lib/editor/extensions.ts (create)
  </files>
  <action>
    1. Install Tiptap dependencies:
       ```bash
       npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-placeholder
       npm install dompurify
       npm install -D @types/dompurify
       ```

    2. Create lib/editor/extensions.ts:
       - Configure StarterKit with limited heading levels (h2, h3)
       - Configure Placeholder extension
       - Export as array for useEditor

    3. Create components/case-study/editor/editor-toolbar.tsx:
       - Formatting buttons: Bold, Italic
       - List buttons: Bullet list, Numbered list
       - Heading button: Toggle H3
       - Undo/Redo buttons
       - Uses editor instance from context
       - Active state highlighting

    4. Create components/case-study/editor/section-editor.tsx:
       - Props: section (CaseStudySection), onChange, onRegenerate
       - Header with section title and description
       - Tiptap EditorContent component
       - Toolbar above editor
       - Character count below
       - "Regenerate" button with dialog trigger
       - DOMPurify sanitization on content load
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Navigate to case study editor
    # 2. Click on a section
    # 3. Editor renders with existing content
    # 4. Can type and format text
    # 5. Toolbar buttons work correctly
    # 6. Character count updates
    ```
  </verify>
  <done>
    - Tiptap editor renders correctly
    - Toolbar provides formatting options
    - Content changes trigger onChange
    - Character count displays
    - Content is sanitized
  </done>
</task>

<task type="auto">
  <n>Create Editor Layout and Navigation</n>
  <files>
    - components/case-study/editor/case-study-editor.tsx (create)
    - components/case-study/editor/section-sidebar.tsx (create)
    - components/case-study/editor/editor-header.tsx (create)
    - app/(dashboard)/case-studies/[id]/edit/page.tsx (modify)
  </files>
  <action>
    1. Create components/case-study/editor/section-sidebar.tsx:
       - List of all sections with icons
       - Active section highlighted
       - Click to navigate
       - Status indicators: ✓ edited, • generated, ○ empty
       - Collapsible on mobile

    2. Create components/case-study/editor/editor-header.tsx:
       - Case study title (editable inline)
       - Save status: "Saved" / "Saving..." / "Unsaved changes"
       - Action buttons: Preview, Export
       - Back button to case studies list

    3. Create components/case-study/editor/case-study-editor.tsx:
       - Main editor container
       - Three-column layout: Sidebar | Editor | Preview (optional)
       - Responsive: stacked on mobile
       - Uses useEditorStore for state
       - Initializes editor with loaded content
       - Handles section switching

    4. Update app/(dashboard)/case-studies/[id]/edit/page.tsx:
       - After generation, render CaseStudyEditor
       - Pass loaded content to editor
       - Handle save errors
       - Confirmation before leaving with unsaved changes
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Open case study editor
    # 2. Sidebar shows all 7 sections
    # 3. Click section -> editor updates
    # 4. Edit content -> save status shows "Unsaved"
    # 5. Auto-save triggers -> status shows "Saved"
    # 6. Section status updates in sidebar
    ```
  </verify>
  <done>
    - Editor layout renders correctly
    - Sidebar navigation works
    - Section switching preserves content
    - Save status reflects actual state
    - Responsive layout works on mobile
  </done>
</task>

<task type="auto">
  <n>Implement Regeneration Dialog</n>
  <files>
    - components/case-study/editor/regenerate-dialog.tsx (create)
    - components/case-study/editor/section-editor.tsx (modify)
  </files>
  <action>
    1. Create components/case-study/editor/regenerate-dialog.tsx:
       - Modal dialog (shadcn Dialog)
       - Section title in header
       - Preset options as buttons:
         - "Make it shorter"
         - "Make it more detailed"
         - "Use a different angle"
         - "Focus on metrics"
       - Custom instruction textarea
       - "Regenerate" button with loading state
       - "Cancel" button
       - On success: closes dialog, updates section

    2. Update components/case-study/editor/section-editor.tsx:
       - Add "Regenerate" button to header
       - Button opens RegenerateDialog
       - Pass current content and onRegenerate callback
       - Show loading indicator during regeneration
       - Animate content change on regeneration complete

    3. Handle regeneration flow:
       - User clicks regenerate button
       - Dialog opens with options
       - User selects or types instruction
       - API call made with loading state
       - On success: dialog closes, content updates
       - On error: show error in dialog, allow retry
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Open a section in editor
    # 2. Click "Regenerate"
    # 3. Dialog opens with options
    # 4. Click "Make it shorter"
    # 5. Loading state shows
    # 6. New content appears
    # 7. Try custom instruction -> works
    # 8. Try when AI fails -> error shown with retry
    ```
  </verify>
  <done>
    - Regenerate dialog opens correctly
    - Preset options work
    - Custom instruction works
    - Loading state during regeneration
    - Content updates on success
    - Errors handled gracefully
  </done>
</task>

<task type="auto">
  <n>Implement Auto-Save</n>
  <files>
    - lib/hooks/use-auto-save.ts (create)
    - lib/hooks/use-case-study-editor.ts (modify)
    - components/case-study/editor/case-study-editor.tsx (modify)
  </files>
  <action>
    1. Create lib/hooks/use-auto-save.ts:
       - useAutoSave(delay = 3000) hook
       - Watches isDirty state from editor store
       - Debounces save calls
       - Clears timeout on content change
       - Saves on unmount if dirty
       - See RESEARCH.md for implementation

    2. Update lib/hooks/use-case-study-editor.ts:
       - Add lastSavedAt timestamp
       - Track save errors
       - Implement optimistic updates

    3. Update components/case-study/editor/case-study-editor.tsx:
       - Call useAutoSave hook
       - Add beforeunload handler for unsaved changes
       - Show "Unsaved changes" warning in header
       - Manual save shortcut: Cmd/Ctrl + S

    4. Handle edge cases:
       - Rapid edits don't spam API
       - Save errors show notification
       - Can retry failed saves
       - Offline handling (queue saves)
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Edit section content
    # 2. Wait 3 seconds -> auto-saves
    # 3. Edit again quickly -> save debounced
    # 4. Refresh page -> content persisted
    # 5. Cmd+S -> manual save
    # 6. Try to close tab with unsaved -> warning
    ```
  </verify>
  <done>
    - Auto-save triggers after delay
    - Debouncing works correctly
    - Content persists across refreshes
    - Manual save works
    - Unsaved changes warning works
    - Save errors handled
  </done>
</task>

---

## Plan 3.3: Preview and Export

<task type="auto">
  <n>Create Preview Component</n>
  <files>
    - components/case-study/preview/case-study-preview.tsx (create)
    - components/case-study/preview/section-preview.tsx (create)
    - components/case-study/preview/preview-header.tsx (create)
    - app/(dashboard)/case-studies/[id]/preview/page.tsx (create)
  </files>
  <action>
    1. Create components/case-study/preview/preview-header.tsx:
       - Case study title (large heading)
       - Metadata: Company, Role, Timeline
       - Styled badge for status (draft/published)

    2. Create components/case-study/preview/section-preview.tsx:
       - Props: section (CaseStudySection)
       - Section title as H2
       - Content rendered as HTML (sanitized)
       - Clean typography styling
       - Anchor ID for linking

    3. Create components/case-study/preview/case-study-preview.tsx:
       - Full case study preview
       - PreviewHeader at top
       - All sections in order
       - Table of contents (sticky on desktop)
       - Print-friendly styling
       - Theme toggle (light/dark)

    4. Create app/(dashboard)/case-studies/[id]/preview/page.tsx:
       - Full-page preview
       - Back button to editor
       - "Edit" button
       - "Export" button
       - "Share" button (if published)
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. From editor, click "Preview"
    # 2. Full preview page loads
    # 3. All sections render correctly
    # 4. Table of contents links work
    # 5. Print preview (Cmd+P) looks good
    # 6. Back to editor works
    ```
  </verify>
  <done>
    - Preview renders all sections
    - Typography is clean and readable
    - Table of contents works
    - Navigation back to editor
    - Print-friendly styling
  </done>
</task>

<task type="auto">
  <n>Implement Markdown Export</n>
  <files>
    - lib/export/markdown.ts (create)
    - components/case-study/export/export-dialog.tsx (create)
    - components/case-study/export/copy-markdown.tsx (create)
  </files>
  <action>
    1. Install dependencies:
       ```bash
       npm install turndown
       npm install -D @types/turndown
       ```

    2. Create lib/export/markdown.ts:
       - exportToMarkdown(content: CaseStudyContent): string
       - Generates frontmatter with metadata
       - Converts HTML to Markdown with Turndown
       - Formats sections with proper headings
       - See RESEARCH.md for implementation

    3. Create components/case-study/export/export-dialog.tsx:
       - Modal with export options
       - "Download as Markdown" button
       - "Copy to Clipboard" button
       - Preview of markdown output (scrollable)
       - Success feedback on copy/download

    4. Create components/case-study/export/copy-markdown.tsx:
       - Inline button for quick copy
       - Shows "Copied!" feedback
       - Resets after 2 seconds

    5. Wire up to editor:
       - Export button in editor header
       - Opens ExportDialog
       - Download creates .md file
       - Copy puts markdown in clipboard
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Open case study editor
    # 2. Click "Export"
    # 3. Dialog shows markdown preview
    # 4. Click "Download" -> .md file downloads
    # 5. Open file -> content is correct
    # 6. Click "Copy" -> clipboard has markdown
    # 7. Paste in markdown editor -> renders correctly
    ```
  </verify>
  <done>
    - Markdown export generates valid content
    - Frontmatter includes all metadata
    - Download creates proper file
    - Copy to clipboard works
    - Exported markdown renders correctly elsewhere
  </done>
</task>

<task type="auto">
  <n>Add Editor Polish and Finalization</n>
  <files>
    - components/case-study/editor/case-study-editor.tsx (modify)
    - components/case-study/editor/section-sidebar.tsx (modify)
    - app/(dashboard)/case-studies/[id]/edit/page.tsx (modify)
  </files>
  <action>
    1. Add inline preview panel:
       - Toggle button: "Show Preview"
       - Three-panel layout: Sidebar | Editor | Preview
       - Preview updates in real-time
       - Can collapse preview to expand editor

    2. Add keyboard shortcuts:
       - Cmd/Ctrl + S: Save
       - Cmd/Ctrl + P: Toggle preview
       - Cmd/Ctrl + E: Focus editor
       - Arrow keys: Navigate sections (when sidebar focused)
       - Document shortcuts with tooltip

    3. Add progress tracking:
       - Section completion percentage
       - Progress bar in header
       - "Review" prompt when all sections edited
       - Nudge for short sections

    4. Polish UI:
       - Smooth transitions between sections
       - Loading states for all async operations
       - Error boundaries with recovery
       - Empty state for new case studies
       - Tooltips on all action buttons

    5. Add confirmation flows:
       - "Generate New Content" (will overwrite)
       - "Discard Changes" (unsaved edits)
       - "Delete Case Study"
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Test all keyboard shortcuts
    # 2. Toggle preview panel -> works smoothly
    # 3. Progress tracking updates correctly
    # 4. Confirmation dialogs appear appropriately
    # 5. All transitions are smooth
    # 6. Error states handled gracefully
    ```
  </verify>
  <done>
    - Preview panel toggles smoothly
    - Keyboard shortcuts all work
    - Progress tracking accurate
    - All confirmation flows work
    - UI is polished and consistent
    - Error handling complete
  </done>
</task>

---

## Wave Execution Strategy

### Wave 1 (Parallel)
- Task: Define Case Study Structure and Types
- Task: Set Up Tiptap Rich Text Editor

### Wave 2 (Sequential after Wave 1)
- Task: Implement Case Study Generation API

### Wave 3 (Sequential after Wave 2)
- Task: Create Generation Flow UI

### Wave 4 (Sequential after Wave 3)
- Task: Create Editor Layout and Navigation

### Wave 5 (Parallel after Wave 4)
- Task: Implement Regeneration Dialog
- Task: Implement Auto-Save

### Wave 6 (Parallel after Wave 5)
- Task: Create Preview Component
- Task: Implement Markdown Export

### Wave 7 (Sequential after Wave 6)
- Task: Add Editor Polish and Finalization

---

## Git Commit Strategy

```
feat(phase-3): define case study structure and types
feat(phase-3): set up tiptap rich text editor
feat(phase-3): implement case study generation api
feat(phase-3): create generation flow ui
feat(phase-3): create editor layout and navigation
feat(phase-3): implement section regeneration dialog
feat(phase-3): implement auto-save functionality
feat(phase-3): create preview component
feat(phase-3): implement markdown export
feat(phase-3): add editor polish and keyboard shortcuts
docs(phase-3): complete phase 3 summary
```
