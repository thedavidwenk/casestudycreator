# Phase 3: Case Study Generator - Technical Research

## Technology Decisions

### Rich Text Editor

**Options Evaluated**
| Library | Pros | Cons | Decision |
|---------|------|------|----------|
| Tiptap | Extensible, modern, React-friendly | Learning curve | **Selected** |
| Slate.js | Very flexible | Complex setup | Rejected |
| React-Quill | Simple | Less customizable | Rejected |
| Lexical | Meta-backed | Overkill for our needs | Rejected |

**Why Tiptap?**
- Built on ProseMirror (battle-tested)
- First-class React support
- Extensions for collaboration (future)
- Easy to customize toolbar
- Good TypeScript support
- Can restrict formatting options

**Tiptap Setup**
```typescript
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';

const editor = useEditor({
  extensions: [
    StarterKit.configure({
      heading: { levels: [2, 3] },
    }),
    Placeholder.configure({
      placeholder: 'Start writing...',
    }),
  ],
  content: initialContent,
  onUpdate: ({ editor }) => {
    onContentChange(editor.getHTML());
  },
});
```

### Markdown Processing

**markdown-it for parsing and rendering**
```typescript
import MarkdownIt from 'markdown-it';

const md = new MarkdownIt({
  html: false,
  breaks: true,
  linkify: true,
});

// Render markdown to HTML
const html = md.render(markdownContent);
```

**Turndown for HTML to Markdown**
```typescript
import TurndownService from 'turndown';

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
});

// Convert editor HTML to Markdown
const markdown = turndown.turndown(editorHtml);
```

## Data Structures

### Case Study Content Schema

```typescript
// types/case-study.ts

export interface CaseStudyContent {
  metadata: CaseStudyMetadata;
  sections: CaseStudySection[];
  generatedAt: string;
  lastEditedAt: string;
}

export interface CaseStudyMetadata {
  title: string;
  company?: string;
  role: string;
  timeline: {
    start: string;
    end?: string;
    isOngoing: boolean;
  };
}

export interface CaseStudySection {
  id: string;
  type: SectionType;
  title: string;
  content: string; // HTML from editor
  isEdited: boolean;
  isGenerated: boolean;
  generatedAt?: string;
  editedAt?: string;
}

export type SectionType =
  | 'overview'
  | 'challenge'
  | 'approach'
  | 'key_decisions'
  | 'solution'
  | 'results'
  | 'reflection';

export const SECTION_CONFIG: Record<SectionType, {
  title: string;
  description: string;
  minLength: number;
  maxLength: number;
}> = {
  overview: {
    title: 'Overview',
    description: 'Brief project summary and your role',
    minLength: 100,
    maxLength: 500,
  },
  challenge: {
    title: 'The Challenge',
    description: 'Problem statement, business context, constraints',
    minLength: 300,
    maxLength: 1500,
  },
  approach: {
    title: 'My Approach',
    description: 'Your process, methods, and decision-making',
    minLength: 400,
    maxLength: 2000,
  },
  key_decisions: {
    title: 'Key Decisions',
    description: 'Significant design decisions with rationale',
    minLength: 300,
    maxLength: 1500,
  },
  solution: {
    title: 'The Solution',
    description: 'What you delivered and how it addressed the challenge',
    minLength: 300,
    maxLength: 1500,
  },
  results: {
    title: 'Results & Impact',
    description: 'Outcomes, metrics, and learnings',
    minLength: 200,
    maxLength: 1000,
  },
  reflection: {
    title: 'Reflection',
    description: "What you'd do differently, key takeaways",
    minLength: 100,
    maxLength: 800,
  },
};
```

### Generation Prompt

```typescript
// lib/ai/prompts.ts

export const GENERATION_SYSTEM_PROMPT = `You are an expert portfolio writer helping Product Designers create compelling case studies. You write in a professional but engaging tone that showcases the designer's skills and decision-making.

Guidelines:
- Write in first person ("I led...", "My approach was...")
- Be specific and concrete, not vague
- Highlight decision-making and problem-solving
- Include relevant metrics when available
- Keep sections focused and scannable
- Use active voice
- Avoid jargon unless industry-specific

Do NOT:
- Make up metrics or details not provided
- Use generic statements that could apply to any project
- Be overly self-congratulatory
- Include placeholder text like "[X]" or "..."`;

export const buildGenerationPrompt = (
  input: ProjectInput,
  research: ResearchOutput,
  chatHistory: ChatMessage[]
) => `
Based on the following project information and research insights, generate a complete case study.

## Project Input
${JSON.stringify(input, null, 2)}

## Research Insights
${JSON.stringify(research, null, 2)}

## Additional Context from Discussion
${chatHistory.map(m => `${m.role}: ${m.content}`).join('\n')}

---

Generate the case study with the following structure. Return as JSON:

{
  "overview": "HTML string with 2-3 sentences...",
  "challenge": "HTML string with paragraphs...",
  "approach": "HTML string with paragraphs...",
  "keyDecisions": "HTML string with 2-3 decisions as bullet points or paragraphs...",
  "solution": "HTML string with paragraphs...",
  "results": "HTML string with paragraphs...",
  "reflection": "HTML string with 1-2 paragraphs..."
}

Use basic HTML formatting: <p>, <strong>, <em>, <ul>, <li>, <h3> (for sub-sections only).
`;
```

### Section Regeneration Prompt

```typescript
export const buildRegeneratePrompt = (
  sectionType: SectionType,
  currentContent: string,
  instruction: string,
  context: { input: ProjectInput; research: ResearchOutput }
) => `
I need to regenerate the "${SECTION_CONFIG[sectionType].title}" section of this case study.

## Current Content
${currentContent}

## Instruction
${instruction}

## Project Context
${JSON.stringify(context.input, null, 2)}

## Research Insights
${JSON.stringify(context.research, null, 2)}

---

Generate a new version of this section following the instruction. Return ONLY the HTML content for this section, no JSON wrapper.

Requirements:
- ${SECTION_CONFIG[sectionType].description}
- Length: ${SECTION_CONFIG[sectionType].minLength}-${SECTION_CONFIG[sectionType].maxLength} characters
- Use basic HTML: <p>, <strong>, <em>, <ul>, <li>
`;
```

## File Structure

```
app/
├── (dashboard)/
│   └── case-studies/
│       └── [id]/
│           ├── page.tsx              # Redirect to edit
│           └── edit/
│               └── page.tsx          # Editor page

components/
├── case-study/
│   ├── editor/
│   │   ├── case-study-editor.tsx     # Main editor component
│   │   ├── section-editor.tsx        # Individual section editor
│   │   ├── section-toolbar.tsx       # Formatting toolbar
│   │   ├── section-sidebar.tsx       # Section navigation
│   │   └── regenerate-dialog.tsx     # Regeneration options
│   ├── preview/
│   │   ├── case-study-preview.tsx    # Full preview
│   │   └── section-preview.tsx       # Section preview
│   └── export/
│       ├── export-dialog.tsx         # Export options
│       └── markdown-export.ts        # Export logic

lib/
├── ai/
│   └── generate.ts                   # Generation logic
├── export/
│   └── markdown.ts                   # Markdown conversion
└── hooks/
    ├── use-case-study-editor.ts      # Editor state management
    └── use-auto-save.ts              # Auto-save logic
```

## API Endpoints

### POST /api/ai/generate
Generate complete case study from research.

**Request**
```typescript
interface GenerateRequest {
  caseStudyId: string;
  input: ProjectInput;
  research: ResearchOutput;
  chatHistory: ChatMessage[];
}
```

**Response**
```typescript
interface GenerateResponse {
  success: boolean;
  data?: {
    sections: Record<SectionType, string>;
  };
  error?: string;
}
```

### POST /api/ai/regenerate
Regenerate a single section.

**Request**
```typescript
interface RegenerateRequest {
  caseStudyId: string;
  sectionType: SectionType;
  currentContent: string;
  instruction: string;
}
```

**Response**
```typescript
interface RegenerateResponse {
  success: boolean;
  content?: string;
  error?: string;
}
```

## Editor State Management

```typescript
// lib/hooks/use-case-study-editor.ts
import { create } from 'zustand';

interface EditorState {
  caseStudyId: string | null;
  content: CaseStudyContent | null;
  activeSection: SectionType;
  isDirty: boolean;
  isSaving: boolean;
  isGenerating: boolean;

  // Actions
  setActiveSection: (section: SectionType) => void;
  updateSection: (type: SectionType, content: string) => void;
  regenerateSection: (type: SectionType, instruction: string) => Promise<void>;
  save: () => Promise<void>;
  generateAll: () => Promise<void>;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  caseStudyId: null,
  content: null,
  activeSection: 'overview',
  isDirty: false,
  isSaving: false,
  isGenerating: false,

  setActiveSection: (section) => set({ activeSection: section }),

  updateSection: (type, content) => {
    set((state) => ({
      isDirty: true,
      content: state.content ? {
        ...state.content,
        sections: state.content.sections.map((s) =>
          s.type === type
            ? { ...s, content, isEdited: true, editedAt: new Date().toISOString() }
            : s
        ),
      } : null,
    }));
  },

  regenerateSection: async (type, instruction) => {
    set({ isGenerating: true });
    try {
      const response = await fetch('/api/ai/regenerate', {
        method: 'POST',
        body: JSON.stringify({
          caseStudyId: get().caseStudyId,
          sectionType: type,
          currentContent: get().content?.sections.find(s => s.type === type)?.content,
          instruction,
        }),
      });
      const data = await response.json();
      if (data.success) {
        get().updateSection(type, data.content);
      }
    } finally {
      set({ isGenerating: false });
    }
  },

  save: async () => {
    set({ isSaving: true });
    try {
      await saveCaseStudyContent(get().caseStudyId!, get().content!);
      set({ isDirty: false });
    } finally {
      set({ isSaving: false });
    }
  },

  generateAll: async () => {
    // Implementation for full generation
  },
}));
```

## Auto-Save Implementation

```typescript
// lib/hooks/use-auto-save.ts
import { useEffect, useRef } from 'react';
import { useEditorStore } from './use-case-study-editor';

export function useAutoSave(delay = 3000) {
  const { isDirty, save, content } = useEditorStore();
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (isDirty && content) {
      // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Set new timeout
      timeoutRef.current = setTimeout(() => {
        save();
      }, delay);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isDirty, content, save, delay]);

  // Save on unmount if dirty
  useEffect(() => {
    return () => {
      if (isDirty) {
        save();
      }
    };
  }, []);
}
```

## Markdown Export

```typescript
// lib/export/markdown.ts
import TurndownService from 'turndown';

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
});

export function exportToMarkdown(content: CaseStudyContent): string {
  const frontmatter = `---
title: ${content.metadata.title}
company: ${content.metadata.company || 'N/A'}
role: ${content.metadata.role}
timeline: ${formatTimeline(content.metadata.timeline)}
---

`;

  const sections = content.sections
    .map((section) => {
      const markdown = turndown.turndown(section.content);
      return `## ${section.title}\n\n${markdown}`;
    })
    .join('\n\n');

  return frontmatter + `# ${content.metadata.title}\n\n` + sections;
}

function formatTimeline(timeline: CaseStudyMetadata['timeline']): string {
  const start = new Date(timeline.start).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  if (timeline.isOngoing) {
    return `${start} - Present`;
  }

  if (timeline.end) {
    const end = new Date(timeline.end).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
    return `${start} - ${end}`;
  }

  return start;
}
```

## Dependencies

```json
{
  "dependencies": {
    "@tiptap/react": "^2.2.0",
    "@tiptap/starter-kit": "^2.2.0",
    "@tiptap/extension-placeholder": "^2.2.0",
    "markdown-it": "^14.0.0",
    "turndown": "^7.1.2"
  },
  "devDependencies": {
    "@types/markdown-it": "^13.0.0",
    "@types/turndown": "^5.0.4"
  }
}
```

## Known Pitfalls & Solutions

### Tiptap Content Persistence

**Problem**: Editor content resets on re-render.

**Solution**: Use `content` prop only for initial value:
```typescript
const editor = useEditor({
  content: initialContent, // Only used on mount
  // ...
});

// Update content externally
useEffect(() => {
  if (editor && externalContent !== editor.getHTML()) {
    editor.commands.setContent(externalContent);
  }
}, [externalContent]);
```

### HTML Sanitization

**Problem**: AI might generate unsafe HTML.

**Solution**: Sanitize before rendering:
```typescript
import DOMPurify from 'dompurify';

const cleanHtml = DOMPurify.sanitize(aiGeneratedHtml, {
  ALLOWED_TAGS: ['p', 'strong', 'em', 'ul', 'ol', 'li', 'h2', 'h3', 'br'],
});
```

### Large Content Performance

**Problem**: Long case studies slow down editor.

**Solution**: Virtualize section list, lazy load editors:
```typescript
// Only mount editor for active section
{sections.map((section) => (
  <div key={section.id} className={section.type === activeSection ? '' : 'hidden'}>
    {section.type === activeSection && (
      <SectionEditor section={section} />
    )}
  </div>
))}
```

## Integration Points

### With Phase 2 (AI Engine)
- Receives ProjectInput and ResearchOutput
- Uses same Claude client and error handling
- Chat history provides additional context

### With Phase 4 (Branding)
- Preview component accepts brand settings
- Export includes brand metadata
- Editor toolbar matches brand colors

### With Phase 5 (Sharing)
- Content used for public page rendering
- Metadata used for SEO
- Export format compatible with public URL structure
