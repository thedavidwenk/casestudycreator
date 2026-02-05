# Phase 2: AI Research Engine - Technical Research

## Technology Decisions

### Claude API Integration

**Model Selection**
- **claude-sonnet-4-20250514**: Best balance of quality, speed, and cost
- Fast enough for interactive use (~2-5s for typical responses)
- Quality sufficient for research synthesis
- Cost-effective for user-facing application

**API Configuration**
```typescript
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// For research synthesis
const response = await anthropic.messages.create({
  model: "claude-sonnet-4-20250514",
  max_tokens: 2048,
  messages: [{ role: "user", content: prompt }],
});

// For streaming chat
const stream = anthropic.messages.stream({
  model: "claude-sonnet-4-20250514",
  max_tokens: 1024,
  messages: conversationHistory,
});
```

**Streaming Implementation**
```typescript
// API route for streaming
export async function POST(req: Request) {
  const { messages } = await req.json();

  const stream = anthropic.messages.stream({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    messages,
  });

  // Return as streaming response
  return new Response(stream.toReadableStream(), {
    headers: { "Content-Type": "text/event-stream" },
  });
}
```

### Prompt Engineering

**Research Synthesis Prompt**
```typescript
const RESEARCH_SYSTEM_PROMPT = `You are an expert portfolio consultant who helps Product Designers create compelling case studies. Your role is to analyze their project information and provide structured insights that will help them tell their story effectively.

You should:
- Identify the most compelling aspects of their work
- Suggest narrative angles that resonate with hiring managers
- Point out areas that need more detail or clarity
- Be specific to their project, not generic
- Use professional but warm language

Do NOT:
- Make up details they didn't provide
- Be overly flattering or sycophantic
- Give generic advice that could apply to any project
- Overwhelm with too many suggestions`;

const RESEARCH_USER_PROMPT = (input: ProjectInput) => `
Analyze this Product Design project and provide structured insights:

## Project Overview
- Name: ${input.projectName}
- Company: ${input.companyName}
- Role: ${input.role}
- Timeline: ${input.startDate} - ${input.endDate}
- Type: ${input.projectType}

## Problem & Goals
${input.problem}

Business Goals: ${input.businessGoals}
Target Users: ${input.targetUsers}
Constraints: ${input.constraints || 'Not specified'}

## Process & Role
Role Details: ${input.roleDetails}
Methods Used: ${input.methods.join(', ')}
Collaboration: ${input.collaboration}
Challenges: ${input.challenges}

## Results & Impact
Outcome: ${input.outcome}
Metrics: ${input.metrics || 'Not specified'}
Learnings: ${input.learnings}
Would Do Differently: ${input.improvements || 'Not specified'}

---

Provide your analysis in this exact JSON format:
{
  "executiveSummary": "2-3 sentence project overview",
  "keyInsights": ["insight 1", "insight 2", "insight 3"],
  "storyArcSuggestions": ["suggestion 1", "suggestion 2"],
  "highlightOpportunities": ["opportunity 1", "opportunity 2"],
  "questionsToConsider": ["question 1", "question 2", "question 3"]
}`;
```

**Chat Continuation Prompt**
```typescript
const CHAT_SYSTEM_PROMPT = `You are continuing a conversation about a Product Designer's case study. You have access to their project details and the initial research analysis.

Your role is to:
- Answer questions about improving their case study
- Provide specific, actionable suggestions
- Help them articulate their contributions clearly
- Maintain context from the entire conversation

Keep responses concise (2-4 paragraphs max) unless they ask for more detail.`;
```

### State Management

**Zustand for Client State**
```typescript
// lib/stores/case-study-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WizardState {
  currentStep: number;
  projectOverview: ProjectOverview | null;
  problemGoals: ProblemGoals | null;
  processRole: ProcessRole | null;
  resultsImpact: ResultsImpact | null;
  research: ResearchOutput | null;
  chatMessages: ChatMessage[];

  setCurrentStep: (step: number) => void;
  setProjectOverview: (data: ProjectOverview) => void;
  setProblemGoals: (data: ProblemGoals) => void;
  setProcessRole: (data: ProcessRole) => void;
  setResultsImpact: (data: ResultsImpact) => void;
  setResearch: (data: ResearchOutput) => void;
  addChatMessage: (message: ChatMessage) => void;
  reset: () => void;
}

export const useCaseStudyStore = create<WizardState>()(
  persist(
    (set) => ({
      currentStep: 1,
      projectOverview: null,
      problemGoals: null,
      processRole: null,
      resultsImpact: null,
      research: null,
      chatMessages: [],

      setCurrentStep: (step) => set({ currentStep: step }),
      setProjectOverview: (data) => set({ projectOverview: data }),
      setProblemGoals: (data) => set({ problemGoals: data }),
      setProcessRole: (data) => set({ processRole: data }),
      setResultsImpact: (data) => set({ resultsImpact: data }),
      setResearch: (data) => set({ research: data }),
      addChatMessage: (message) =>
        set((state) => ({ chatMessages: [...state.chatMessages, message] })),
      reset: () =>
        set({
          currentStep: 1,
          projectOverview: null,
          problemGoals: null,
          processRole: null,
          resultsImpact: null,
          research: null,
          chatMessages: [],
        }),
    }),
    { name: 'case-study-wizard' }
  )
);
```

## Data Structures

### TypeScript Types

```typescript
// types/case-study.ts

export interface ProjectOverview {
  projectName: string;
  companyName?: string;
  role: string;
  startDate: string;
  endDate?: string;
  isOngoing: boolean;
  projectType: ProjectType;
}

export type ProjectType =
  | 'app_design'
  | 'website'
  | 'design_system'
  | 'product_feature'
  | 'user_research'
  | 'brand_identity'
  | 'other';

export interface ProblemGoals {
  problem: string;
  businessGoals: string;
  targetUsers: string;
  constraints?: string;
}

export interface ProcessRole {
  roleDetails: string;
  methods: DesignMethod[];
  collaboration: string;
  challenges: string;
}

export type DesignMethod =
  | 'user_research'
  | 'competitive_analysis'
  | 'user_interviews'
  | 'surveys'
  | 'personas'
  | 'journey_mapping'
  | 'wireframing'
  | 'prototyping'
  | 'usability_testing'
  | 'a_b_testing'
  | 'design_system'
  | 'other';

export interface ResultsImpact {
  outcome: string;
  metrics?: string;
  learnings: string;
  improvements?: string;
}

export interface ResearchOutput {
  executiveSummary: string;
  keyInsights: string[];
  storyArcSuggestions: string[];
  highlightOpportunities: string[];
  questionsToConsider: string[];
  generatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ProjectInput {
  ...ProjectOverview;
  ...ProblemGoals;
  ...ProcessRole;
  ...ResultsImpact;
}
```

### Database Storage

```typescript
// Stored in case_studies.research JSONB column
interface StoredResearch {
  input: ProjectInput;
  output: ResearchOutput;
  chatHistory: ChatMessage[];
  tokenUsage: {
    research: number;
    chat: number;
  };
  updatedAt: string;
}
```

## File Structure

```
app/
├── (dashboard)/
│   └── case-studies/
│       └── new/
│           ├── page.tsx              # Wizard container
│           ├── step-1/
│           │   └── page.tsx          # Project overview step
│           ├── step-2/
│           │   └── page.tsx          # Problem & goals step
│           ├── step-3/
│           │   └── page.tsx          # Process & role step
│           ├── step-4/
│           │   └── page.tsx          # Results & impact step
│           └── research/
│               └── page.tsx          # Research output + chat

├── api/
│   └── ai/
│       ├── research/
│       │   └── route.ts              # Research synthesis endpoint
│       └── chat/
│           └── route.ts              # Chat streaming endpoint

components/
├── wizard/
│   ├── wizard-container.tsx
│   ├── wizard-progress.tsx
│   ├── wizard-navigation.tsx
│   └── step-indicator.tsx
├── case-study/
│   ├── project-overview-form.tsx
│   ├── problem-goals-form.tsx
│   ├── process-role-form.tsx
│   ├── results-impact-form.tsx
│   ├── research-display.tsx
│   └── research-chat.tsx

lib/
├── ai/
│   ├── client.ts                     # Anthropic client setup
│   ├── prompts.ts                    # Prompt templates
│   └── research.ts                   # Research generation logic
├── stores/
│   └── case-study-store.ts           # Zustand store
└── validations/
    └── case-study.ts                 # Zod schemas
```

## API Endpoints

### POST /api/ai/research
Generate research synthesis from project input.

**Request**
```typescript
interface ResearchRequest {
  input: ProjectInput;
  caseStudyId: string;
}
```

**Response**
```typescript
interface ResearchResponse {
  success: boolean;
  data?: ResearchOutput;
  error?: string;
  tokenUsage?: number;
}
```

### POST /api/ai/chat
Stream chat response.

**Request**
```typescript
interface ChatRequest {
  messages: ChatMessage[];
  context: {
    input: ProjectInput;
    research: ResearchOutput;
  };
  caseStudyId: string;
}
```

**Response**: Server-Sent Events stream

## Form Validation

```typescript
// lib/validations/case-study.ts
import { z } from 'zod';

export const projectOverviewSchema = z.object({
  projectName: z.string().min(2, 'Project name is required'),
  companyName: z.string().optional(),
  role: z.string().min(2, 'Your role is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
  isOngoing: z.boolean(),
  projectType: z.enum([
    'app_design',
    'website',
    'design_system',
    'product_feature',
    'user_research',
    'brand_identity',
    'other',
  ]),
});

export const problemGoalsSchema = z.object({
  problem: z
    .string()
    .min(100, 'Please provide more detail about the problem (min 100 characters)'),
  businessGoals: z.string().min(50, 'Please describe the business goals'),
  targetUsers: z.string().min(50, 'Please describe your target users'),
  constraints: z.string().optional(),
});

export const processRoleSchema = z.object({
  roleDetails: z.string().min(100, 'Please provide more detail about your role'),
  methods: z.array(z.string()).min(1, 'Select at least one method'),
  collaboration: z.string().min(50, 'Describe how you collaborated'),
  challenges: z.string().min(50, 'Describe the challenges you faced'),
});

export const resultsImpactSchema = z.object({
  outcome: z.string().min(100, 'Please describe the outcome in detail'),
  metrics: z.string().optional(),
  learnings: z.string().min(50, 'What did you learn?'),
  improvements: z.string().optional(),
});
```

## Known Pitfalls & Solutions

### AI Response Parsing

**Problem**: AI might not return valid JSON.

**Solution**: Use Claude's JSON mode and validate:
```typescript
const response = await anthropic.messages.create({
  model: "claude-sonnet-4-20250514",
  max_tokens: 2048,
  messages: [{ role: "user", content: prompt }],
});

// Extract JSON from response
const content = response.content[0];
if (content.type === 'text') {
  try {
    const parsed = JSON.parse(content.text);
    // Validate against expected schema
    return researchOutputSchema.parse(parsed);
  } catch (e) {
    // Fallback: try to extract JSON from markdown code block
    const jsonMatch = content.text.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      return researchOutputSchema.parse(JSON.parse(jsonMatch[1]));
    }
    throw new Error('Failed to parse AI response');
  }
}
```

### Streaming with Server Components

**Problem**: Can't stream directly in Server Components.

**Solution**: Use Route Handlers with client-side consumption:
```typescript
// app/api/ai/chat/route.ts
export async function POST(req: Request) {
  const { messages, context } = await req.json();

  const stream = anthropic.messages.stream({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: CHAT_SYSTEM_PROMPT,
    messages: buildMessagesWithContext(messages, context),
  });

  return new Response(stream.toReadableStream(), {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}

// Client-side consumption
async function streamChat(messages: ChatMessage[]) {
  const response = await fetch('/api/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ messages, context }),
  });

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader!.read();
    if (done) break;

    const chunk = decoder.decode(value);
    // Update UI with chunk
  }
}
```

### Token Limits

**Problem**: Long conversations exceed context limits.

**Solution**: Implement conversation summarization:
```typescript
async function summarizeConversation(messages: ChatMessage[]) {
  if (estimateTokens(messages) < 50000) return messages;

  // Summarize older messages, keep recent
  const recentMessages = messages.slice(-10);
  const olderMessages = messages.slice(0, -10);

  const summary = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 500,
    messages: [{
      role: "user",
      content: `Summarize this conversation concisely:\n${olderMessages.map(m => `${m.role}: ${m.content}`).join('\n')}`
    }]
  });

  return [
    { role: 'assistant', content: `[Previous conversation summary: ${summary.content[0].text}]` },
    ...recentMessages
  ];
}
```

## Integration Points

### With Phase 1 (Infrastructure)
- Uses Supabase client for auth context
- Stores research in case_studies.research column
- User ID for token tracking

### With Phase 3 (Generator)
- ResearchOutput feeds into case study generation
- Chat history provides additional context
- ProjectInput provides structured content

## Dependencies

```json
{
  "dependencies": {
    "@anthropic-ai/sdk": "^0.39.0",
    "zustand": "^4.5.0",
    "zod": "^3.22.0",
    "react-hook-form": "^7.50.0",
    "@hookform/resolvers": "^3.3.0"
  }
}
```

## Error Handling

```typescript
// lib/ai/errors.ts
export class AIError extends Error {
  constructor(
    message: string,
    public code: 'RATE_LIMIT' | 'TIMEOUT' | 'PARSE_ERROR' | 'API_ERROR',
    public retryable: boolean = false
  ) {
    super(message);
    this.name = 'AIError';
  }
}

export function handleAIError(error: unknown): AIError {
  if (error instanceof Anthropic.RateLimitError) {
    return new AIError(
      'Too many requests. Please wait a moment.',
      'RATE_LIMIT',
      true
    );
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new AIError(
      'Connection failed. Please check your internet.',
      'API_ERROR',
      true
    );
  }
  // ... handle other cases
  return new AIError('An unexpected error occurred.', 'API_ERROR', false);
}
```
