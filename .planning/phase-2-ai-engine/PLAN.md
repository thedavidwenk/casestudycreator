# Phase 2: AI Research Engine - Implementation Plan

## Overview
3 atomic plans covering: Input Wizard, AI Research Synthesis, Chat Interface

---

## Plan 2.1: Input Wizard

<task type="auto">
  <n>Create Wizard Container and Progress Components</n>
  <files>
    - app/(dashboard)/case-studies/new/page.tsx (create)
    - app/(dashboard)/case-studies/new/layout.tsx (create)
    - components/wizard/wizard-container.tsx (create)
    - components/wizard/wizard-progress.tsx (create)
    - components/wizard/wizard-navigation.tsx (create)
    - lib/stores/case-study-store.ts (create)
  </files>
  <action>
    1. Install dependencies:
       ```bash
       npm install zustand react-hook-form @hookform/resolvers zod
       ```

    2. Create lib/stores/case-study-store.ts:
       - Zustand store with persist middleware
       - State for each wizard step
       - State for research output and chat messages
       - Actions: setCurrentStep, setStepData, reset
       - Persist to localStorage for recovery

    3. Create components/wizard/wizard-progress.tsx:
       - Horizontal stepper showing 4 steps
       - Icons for each step (clipboard, target, cog, chart)
       - Active, completed, and pending states
       - Step labels: Overview, Goals, Process, Impact

    4. Create components/wizard/wizard-navigation.tsx:
       - Back button (disabled on step 1)
       - Continue/Next button
       - Step indicator (e.g., "Step 2 of 4")
       - Loading state for form submission

    5. Create components/wizard/wizard-container.tsx:
       - Wraps step content with progress and navigation
       - Handles step transitions
       - Validates current step before proceeding
       - Props: currentStep, onNext, onBack, isValid, isLoading

    6. Create app/(dashboard)/case-studies/new/layout.tsx:
       - Page header: "Create New Case Study"
       - Subheader: "Tell us about your project"
       - Container for wizard content

    7. Create app/(dashboard)/case-studies/new/page.tsx:
       - Server component that checks for draft case study
       - If draft exists, show resume prompt
       - Otherwise render wizard starting at step 1
       - Uses parallel routes or client-side routing for steps
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Navigate to /case-studies/new
    # 2. Wizard container renders with progress bar
    # 3. Step 1 is active
    # 4. Navigation shows "Step 1 of 4"
    # 5. Back button is disabled
    # 6. Continue button is present
    ```
  </verify>
  <done>
    - Zustand store created and persisting
    - Wizard progress component shows 4 steps
    - Navigation component handles back/next
    - Container wraps step content properly
    - Layout and page structure in place
  </done>
</task>

<task type="auto">
  <n>Implement Wizard Step Forms</n>
  <files>
    - components/case-study/project-overview-form.tsx (create)
    - components/case-study/problem-goals-form.tsx (create)
    - components/case-study/process-role-form.tsx (create)
    - components/case-study/results-impact-form.tsx (create)
    - lib/validations/case-study.ts (create)
    - types/case-study.ts (create)
    - app/(dashboard)/case-studies/new/page.tsx (modify)
  </files>
  <action>
    1. Create types/case-study.ts with all TypeScript interfaces:
       - ProjectOverview, ProblemGoals, ProcessRole, ResultsImpact
       - ProjectType and DesignMethod enums
       - ResearchOutput and ChatMessage types
       - See RESEARCH.md for full type definitions

    2. Create lib/validations/case-study.ts:
       - Zod schemas for each step
       - projectOverviewSchema (projectName required, etc.)
       - problemGoalsSchema (problem min 100 chars, etc.)
       - processRoleSchema (methods array min 1, etc.)
       - resultsImpactSchema (outcome min 100 chars, etc.)
       - See RESEARCH.md for full schemas

    3. Create components/case-study/project-overview-form.tsx:
       - Form fields: projectName, companyName (optional), role
       - Date pickers for startDate, endDate
       - Checkbox for "ongoing project"
       - Select dropdown for projectType
       - Uses react-hook-form with zod resolver
       - Pre-fills from store if data exists
       - onSubmit saves to store and calls onNext

    4. Create components/case-study/problem-goals-form.tsx:
       - Textarea for problem (with character count)
       - Textarea for businessGoals
       - Textarea for targetUsers
       - Textarea for constraints (optional)
       - Helper text explaining what to include
       - Validation feedback on blur

    5. Create components/case-study/process-role-form.tsx:
       - Textarea for roleDetails
       - Multi-select checkboxes for methods (12 options)
       - Textarea for collaboration
       - Textarea for challenges
       - Method options from DesignMethod type

    6. Create components/case-study/results-impact-form.tsx:
       - Textarea for outcome
       - Textarea for metrics (optional, with helper text)
       - Textarea for learnings
       - Textarea for improvements (optional)
       - Final step shows "Generate Research" as submit text

    7. Update app/(dashboard)/case-studies/new/page.tsx:
       - Render appropriate form based on currentStep
       - Handle step transitions via store
       - On final step, redirect to research generation
  </action>
  <verify>
    ```bash
    npm run dev
    # Test each step:
    # Step 1: Fill project overview -> Next
    # Step 2: Fill problem/goals -> Next
    # Step 3: Fill process/role -> Next
    # Step 4: Fill results/impact -> Generate Research

    # Test validation:
    # Try to proceed with empty required fields -> shows errors
    # Short answers show minimum length errors

    # Test persistence:
    # Fill step 1, refresh page -> data restored
    # Navigate back -> previous data shown
    ```
  </verify>
  <done>
    - All 4 form components created
    - Validation schemas working
    - Forms pre-fill from store
    - Navigation between steps works
    - Data persists on refresh
    - Validation errors display clearly
  </done>
</task>

---

## Plan 2.2: AI Research Synthesis

<task type="auto">
  <n>Set Up Claude API Integration</n>
  <files>
    - lib/ai/client.ts (create)
    - lib/ai/prompts.ts (create)
    - lib/ai/research.ts (create)
    - lib/ai/errors.ts (create)
    - app/api/ai/research/route.ts (create)
    - .env.local (modify - add ANTHROPIC_API_KEY)
  </files>
  <action>
    1. Install Anthropic SDK:
       ```bash
       npm install @anthropic-ai/sdk
       ```

    2. Add to .env.local:
       ```
       ANTHROPIC_API_KEY=your-api-key
       ```

    3. Create lib/ai/client.ts:
       ```typescript
       import Anthropic from "@anthropic-ai/sdk";

       export const anthropic = new Anthropic({
         apiKey: process.env.ANTHROPIC_API_KEY,
       });

       export const AI_MODEL = "claude-sonnet-4-20250514";
       ```

    4. Create lib/ai/prompts.ts:
       - RESEARCH_SYSTEM_PROMPT: Expert portfolio consultant persona
       - buildResearchPrompt(input): Constructs user prompt with all project data
       - CHAT_SYSTEM_PROMPT: Continuation conversation persona
       - See RESEARCH.md for full prompt templates

    5. Create lib/ai/errors.ts:
       - AIError class with code and retryable flag
       - handleAIError function to normalize errors
       - Error codes: RATE_LIMIT, TIMEOUT, PARSE_ERROR, API_ERROR

    6. Create lib/ai/research.ts:
       - generateResearch(input: ProjectInput): Promise<ResearchOutput>
       - Calls Claude API with research prompts
       - Parses JSON response with fallback extraction
       - Validates against ResearchOutput schema
       - Returns structured research data

    7. Create app/api/ai/research/route.ts:
       - POST endpoint for research generation
       - Validates request body
       - Checks user authentication
       - Calls generateResearch
       - Saves result to case_studies.research
       - Returns ResearchOutput or error
  </action>
  <verify>
    ```bash
    # Test API directly:
    curl -X POST http://localhost:3000/api/ai/research \
      -H "Content-Type: application/json" \
      -d '{"input": {...}, "caseStudyId": "test"}'

    # Should return:
    # { "success": true, "data": { "executiveSummary": "...", ... } }

    # Test error handling:
    # Remove API key -> returns appropriate error
    # Invalid input -> returns validation error
    ```
  </verify>
  <done>
    - Anthropic client configured
    - Prompts template system working
    - Research generation returns valid JSON
    - Error handling covers common cases
    - API endpoint authenticated and functional
  </done>
</task>

<task type="auto">
  <n>Create Research Output Display</n>
  <files>
    - app/(dashboard)/case-studies/new/research/page.tsx (create)
    - components/case-study/research-display.tsx (create)
    - components/case-study/research-loading.tsx (create)
    - components/case-study/insight-card.tsx (create)
    - lib/actions/case-studies.ts (modify)
  </files>
  <action>
    1. Create components/case-study/research-loading.tsx:
       - Animated skeleton for research sections
       - Progress message: "Analyzing your project..."
       - Pulsing animation
       - Cancel button (aborts request)

    2. Create components/case-study/insight-card.tsx:
       - Reusable card for displaying insights
       - Props: title, items (array of strings)
       - Icon based on section type
       - Hover state with subtle highlight

    3. Create components/case-study/research-display.tsx:
       - Header with "Research Insights" title
       - Executive summary in highlighted box
       - Grid of insight cards:
         - Key Insights (lightbulb icon)
         - Story Arc Suggestions (sparkles icon)
         - Highlight Opportunities (star icon)
         - Questions to Consider (help-circle icon)
       - Action buttons: "Discuss with AI", "Continue to Case Study"
       - "Regenerate" button if user wants different insights

    4. Create app/(dashboard)/case-studies/new/research/page.tsx:
       - Check if research exists in store
       - If not, trigger generation on mount
       - Show loading state during generation
       - Display research when complete
       - Save research to database
       - Handle errors with retry option

    5. Update lib/actions/case-studies.ts:
       - Add saveResearch(caseStudyId, research) server action
       - Add getResearch(caseStudyId) server action
       - Research saved to case_studies.research JSONB column
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Complete wizard steps 1-4
    # 2. Click "Generate Research"
    # 3. See loading state with animation
    # 4. Research displays with all sections
    # 5. Click "Regenerate" -> new research generated
    # 6. Refresh page -> research persists
    # 7. Check Supabase -> research saved in database
    ```
  </verify>
  <done>
    - Research page generates on visit
    - Loading state shows during generation
    - All research sections display correctly
    - Regenerate creates new research
    - Research persists in database
    - Error states handled with retry
  </done>
</task>

---

## Plan 2.3: Chat Interface

<task type="auto">
  <n>Implement Streaming Chat API</n>
  <files>
    - app/api/ai/chat/route.ts (create)
    - lib/ai/chat.ts (create)
    - lib/hooks/use-chat.ts (create)
  </files>
  <action>
    1. Create lib/ai/chat.ts:
       - buildChatContext(input, research): Creates system context
       - formatMessagesForAPI(messages, context): Prepares messages array
       - estimateTokens(messages): Rough token estimation
       - summarizeIfNeeded(messages): Summarize long conversations

    2. Create app/api/ai/chat/route.ts:
       - POST endpoint for chat
       - Request body: { messages, context, caseStudyId }
       - Validates authentication
       - Builds messages with context
       - Streams response using anthropic.messages.stream
       - Returns ReadableStream for SSE
       - Tracks token usage

    3. Create lib/hooks/use-chat.ts:
       ```typescript
       export function useChat(caseStudyId: string) {
         const [messages, setMessages] = useState<ChatMessage[]>([]);
         const [isStreaming, setIsStreaming] = useState(false);
         const [error, setError] = useState<string | null>(null);

         const sendMessage = async (content: string) => {
           const userMessage = { id: nanoid(), role: 'user', content, timestamp: new Date().toISOString() };
           setMessages(prev => [...prev, userMessage]);
           setIsStreaming(true);

           const response = await fetch('/api/ai/chat', {
             method: 'POST',
             body: JSON.stringify({
               messages: [...messages, userMessage],
               context: { /* from store */ },
               caseStudyId
             })
           });

           const reader = response.body?.getReader();
           const decoder = new TextDecoder();
           let assistantContent = '';

           while (true) {
             const { done, value } = await reader!.read();
             if (done) break;

             const chunk = decoder.decode(value);
             // Parse SSE format
             assistantContent += extractContent(chunk);
             // Update streaming message in state
           }

           setIsStreaming(false);
         };

         return { messages, sendMessage, isStreaming, error };
       }
       ```
  </action>
  <verify>
    ```bash
    npm run dev
    # Test streaming:
    # 1. Use browser DevTools Network tab
    # 2. Send chat request
    # 3. See streaming response in real-time
    # 4. Response completes without errors

    # Test hook:
    # 1. Import useChat in a test component
    # 2. Send message
    # 3. See message appear immediately
    # 4. See streaming response build character by character
    ```
  </verify>
  <done>
    - Chat API streams responses correctly
    - SSE format properly handled
    - useChat hook manages state
    - Streaming updates UI in real-time
    - Token tracking functional
  </done>
</task>

<task type="auto">
  <n>Create Chat Interface Component</n>
  <files>
    - components/case-study/research-chat.tsx (create)
    - components/case-study/chat-message.tsx (create)
    - components/case-study/chat-input.tsx (create)
    - components/case-study/suggested-prompts.tsx (create)
    - app/(dashboard)/case-studies/new/research/page.tsx (modify)
  </files>
  <action>
    1. Create components/case-study/chat-message.tsx:
       - Props: message (ChatMessage), isStreaming
       - Different styles for user vs assistant
       - User: right-aligned, primary color bg
       - Assistant: left-aligned, muted bg, with avatar
       - Streaming indicator (animated dots) when typing
       - Markdown rendering for assistant messages
       - Timestamp display (relative: "2 min ago")

    2. Create components/case-study/chat-input.tsx:
       - Textarea that grows with content
       - Send button (disabled when empty or streaming)
       - Enter to send (Shift+Enter for newline)
       - Character limit indicator
       - Loading state during send

    3. Create components/case-study/suggested-prompts.tsx:
       - Horizontal scrollable list of prompt chips
       - Prompts:
         - "How can I quantify my impact?"
         - "What makes this project compelling?"
         - "How should I explain my role?"
         - "What details are missing?"
       - Click fills input and optionally sends

    4. Create components/case-study/research-chat.tsx:
       - Header: "Discuss Your Research"
       - Messages list with auto-scroll
       - Suggested prompts (hidden after first message)
       - Chat input at bottom
       - Uses useChat hook
       - Saves messages to store on each update

    5. Update app/(dashboard)/case-studies/new/research/page.tsx:
       - Split layout: Research (left/top) | Chat (right/bottom)
       - Toggle to show/hide chat on mobile
       - Chat expands on focus
       - "Continue to Case Study" button always visible
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Go to research page after generating
    # 2. See research on left, chat on right
    # 3. Click suggested prompt -> sends message
    # 4. See user message appear immediately
    # 5. See AI response stream in
    # 6. Send follow-up message -> context maintained
    # 7. Refresh page -> messages persist
    # 8. On mobile -> chat toggles properly
    ```
  </verify>
  <done>
    - Chat interface displays alongside research
    - Messages render with correct styling
    - Streaming shows typing indicator
    - Suggested prompts work
    - Input handles enter/shift+enter
    - Auto-scroll on new messages
    - Messages persist in store
    - Responsive layout works
  </done>
</task>

<task type="auto">
  <n>Finalize Research Flow and Database Sync</n>
  <files>
    - lib/actions/case-studies.ts (modify)
    - app/(dashboard)/case-studies/new/research/page.tsx (modify)
    - components/case-study/research-display.tsx (modify)
  </files>
  <action>
    1. Update lib/actions/case-studies.ts:
       - saveResearchSession(caseStudyId, { input, research, chat })
       - loadResearchSession(caseStudyId)
       - Sync entire research state to database periodically
       - Handle merge conflicts (last write wins)

    2. Add auto-save functionality:
       - Debounced save (5 seconds after last change)
       - Visual indicator: "Saved" / "Saving..."
       - Save on page unload (beforeunload)

    3. Update research page for flow completion:
       - "Continue to Case Study" button
       - Creates case study record if not exists
       - Saves final research state
       - Redirects to /case-studies/[id]/edit (Phase 3)
       - Shows confirmation modal before leaving

    4. Add research refinement features:
       - "Regenerate Section" button on each insight card
       - Regenerates just that section, keeping others
       - "Start Over" option (with confirmation)

    5. Add token usage display:
       - Show estimated tokens used this session
       - Warn if approaching limit (future feature)
       - Track in database for analytics
  </action>
  <verify>
    ```bash
    npm run dev
    # 1. Complete full flow from start
    # 2. Check database has complete research state
    # 3. Close browser, reopen -> can continue where left off
    # 4. Click "Continue to Case Study" -> creates case study
    # 5. Check case_studies table has new record with research
    # 6. Regenerate a section -> only that section changes
    ```
  </verify>
  <done>
    - Research state syncs to database
    - Auto-save works reliably
    - Continue button creates case study
    - Can regenerate individual sections
    - Token usage tracked
    - Complete flow from wizard to case study
  </done>
</task>

---

## Wave Execution Strategy

### Wave 1 (Parallel)
- Task: Create Wizard Container and Progress
- Task: Set Up Claude API Integration

### Wave 2 (Sequential after Wave 1)
- Task: Implement Wizard Step Forms

### Wave 3 (Sequential after Wave 2)
- Task: Create Research Output Display

### Wave 4 (Sequential after Wave 3)
- Task: Implement Streaming Chat API

### Wave 5 (Sequential after Wave 4)
- Task: Create Chat Interface Component

### Wave 6 (Sequential after Wave 5)
- Task: Finalize Research Flow and Database Sync

---

## Git Commit Strategy

```
feat(phase-2): create wizard container and progress components
feat(phase-2): implement wizard step forms with validation
feat(phase-2): set up claude api integration
feat(phase-2): add ai prompts and research generation
feat(phase-2): create research output display
feat(phase-2): implement streaming chat api
feat(phase-2): create chat interface component
feat(phase-2): finalize research flow with database sync
docs(phase-2): complete phase 2 summary
```
