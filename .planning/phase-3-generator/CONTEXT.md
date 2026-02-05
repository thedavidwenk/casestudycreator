# Phase 3: Case Study Generator - Context & Design Decisions

## Overview
This phase transforms research insights into a formatted, editable case study with section-by-section iteration and Markdown export.

## Case Study Structure

### Standard Template Sections

```
┌─────────────────────────────────────────────────────────────────┐
│  CASE STUDY: [Project Name]                                     │
│  [Company] | [Role] | [Timeline]                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. OVERVIEW                                                    │
│     Brief project summary and your role                         │
│                                                                 │
│  2. THE CHALLENGE                                               │
│     Problem statement, business context, constraints            │
│                                                                 │
│  3. MY APPROACH                                                 │
│     Your process, methods, and decision-making                  │
│                                                                 │
│  4. KEY DECISIONS                                               │
│     2-3 significant design decisions with rationale             │
│                                                                 │
│  5. THE SOLUTION                                                │
│     What you delivered and how it addressed the challenge       │
│                                                                 │
│  6. RESULTS & IMPACT                                            │
│     Outcomes, metrics, and learnings                            │
│                                                                 │
│  7. REFLECTION                                                  │
│     What you'd do differently, key takeaways                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Section Content Guidelines

| Section | Length | Focus |
|---------|--------|-------|
| Overview | 2-3 sentences | Hook + context + role |
| Challenge | 2-3 paragraphs | Problem + stakeholders + constraints |
| Approach | 3-4 paragraphs | Process + methods + collaboration |
| Key Decisions | 2-3 decisions | Decision + rationale + trade-offs |
| Solution | 2-3 paragraphs | Deliverables + how it works |
| Results | 2-3 paragraphs | Outcomes + metrics + reception |
| Reflection | 1-2 paragraphs | Learnings + improvements |

## Design Decisions

### Editor Layout

**Split View Design**
```
┌────────────────────────┬────────────────────────┐
│                        │                        │
│     EDITOR             │      PREVIEW           │
│                        │                        │
│  [Section tabs]        │   [Live rendered]      │
│                        │                        │
│  ┌──────────────────┐  │   ┌──────────────────┐ │
│  │ Section content  │  │   │ Formatted output │ │
│  │ (editable)       │  │   │ (read-only)      │ │
│  │                  │  │   │                  │ │
│  └──────────────────┘  │   └──────────────────┘ │
│                        │                        │
│  [Regenerate] [Edit]   │   [Export] [Share]     │
│                        │                        │
└────────────────────────┴────────────────────────┘
```

**Mobile Layout**
- Tabs: Edit | Preview (toggle between)
- Full-width content area
- Floating action button for export

### Section Editing

**Edit Modes**
1. **AI-Generated** (default): Shows AI content with "Edit" button
2. **Manual Edit**: Rich text editor with formatting toolbar
3. **Regenerate**: Request new AI content with optional guidance

**Regeneration Options**
- "Make it shorter"
- "Make it more detailed"
- "Focus on [specific aspect]"
- "Use a different angle"
- Custom instruction input

### Content Generation

**Generation Strategy**
- Generate all sections in one API call (faster, more coherent)
- Use research output + chat history as context
- Structured JSON output for each section
- Stream sections one at a time for perceived speed

**Quality Controls**
- Validate section lengths
- Check for placeholder text ("[...]")
- Verify no contradictions across sections
- Ensure metrics are mentioned if provided

### Preview Rendering

**Styling**
- Clean, professional typography
- Ample whitespace
- Clear section hierarchy
- Mobile-responsive

**Features**
- Smooth scroll navigation
- Section anchors for deep linking
- Print-friendly version
- Toggle between light/dark themes

### Export Options

**Markdown Export**
- Clean, well-structured Markdown
- Frontmatter with metadata
- Compatible with common portfolio platforms
- Images as relative links (future)

**Export Format**
```markdown
---
title: Project Name
company: Company Name
role: Your Role
timeline: Jan 2024 - Mar 2024
---

# Project Name

## Overview
[content]

## The Challenge
[content]

...
```

## User Interactions

### Section Navigation
- Sidebar with section list
- Click to jump to section
- Current section highlighted
- Progress indicator (edited/not edited)

### Auto-Save
- Debounced save on content change (3 seconds)
- Visual indicator: "Saved" / "Saving..."
- Version history (last 10 edits) - future

### Keyboard Shortcuts
- `Cmd/Ctrl + S`: Manual save
- `Cmd/Ctrl + P`: Preview mode
- `Cmd/Ctrl + E`: Edit mode
- `Cmd/Ctrl + Shift + E`: Export

## Edge Cases

### Content Generation
- **AI generates placeholder text**: Highlight and prompt for specifics
- **Section too long**: Offer to summarize
- **Section too short**: Offer to expand
- **Contradictory content**: Flag for review

### Editing
- **User deletes all content**: Show regenerate prompt
- **User pastes large text**: Warn about length
- **Unsaved changes on navigate**: Confirmation modal
- **Browser crash**: Recovery from localStorage

### Export
- **Markdown rendering issues**: Preview validation
- **Special characters**: Proper escaping
- **Long content**: No truncation

## Constraints

### Performance
- Section edit response < 200ms
- AI regeneration < 10s
- Preview render < 100ms
- Export generation < 500ms

### Quality
- Generated content specific to project
- No generic filler text
- Professional tone throughout
- Consistent voice across sections

### Accessibility
- Screen reader support for editor
- Keyboard navigation
- Focus management
- Sufficient color contrast
