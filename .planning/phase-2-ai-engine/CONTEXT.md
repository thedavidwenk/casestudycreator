# Phase 2: AI Research Engine - Context & Design Decisions

## Overview
This phase builds the AI-powered research engine that takes user input about their project and synthesizes it into structured research insights.

## User Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        INPUT WIZARD                              │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐     │
│  │ Project  │ → │ Problem  │ → │ Process  │ → │ Results  │     │
│  │ Overview │   │ & Goals  │   │ & Role   │   │ & Impact │     │
│  └──────────┘   └──────────┘   └──────────┘   └──────────┘     │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      AI PROCESSING                               │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ "Analyzing your project..."                             │    │
│  │ ████████████████████░░░░░░░░░░░░░░░░░░░░░░ 45%         │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    RESEARCH OUTPUT                               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Key Insights         │ Suggested Angles                  │   │
│  │ • Insight 1          │ • "Focus on the metrics..."       │   │
│  │ • Insight 2          │ • "Highlight collaboration..."    │   │
│  │ • Insight 3          │                                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  [Chat with AI] [Continue to Case Study →]                     │
└─────────────────────────────────────────────────────────────────┘
```

## Design Decisions

### Input Wizard Structure

**Step 1: Project Overview**
- Project name (required)
- Company/client name (optional)
- Your role on the project
- Timeline (start date - end date or ongoing)
- Project type (dropdown: App design, Website, Design system, etc.)

**Step 2: Problem & Goals**
- What problem were you solving? (textarea, 500 char min)
- What were the business goals? (textarea)
- Who were the users/audience? (textarea)
- What constraints did you work within? (optional textarea)

**Step 3: Process & Your Role**
- What was your specific role? (textarea)
- What methods did you use? (multi-select: User research, Prototyping, etc.)
- Key collaborators and how you worked together (textarea)
- What challenges did you face? (textarea)

**Step 4: Results & Impact**
- What was the outcome? (textarea)
- Any metrics or measurable results? (textarea, optional)
- What did you learn? (textarea)
- What would you do differently? (optional textarea)

### Research Output Format

**Structured Sections**
1. **Executive Summary**: 2-3 sentence project overview
2. **Key Insights**: 3-5 bullet points of notable aspects
3. **Story Arc Suggestions**: Potential narrative angles
4. **Highlight Opportunities**: What to emphasize
5. **Questions to Consider**: Follow-up prompts for more detail

**Why This Structure?**
- Gives user actionable direction
- Not overwhelming (5 sections max)
- Prompts reflection without being prescriptive
- Easy to iterate on specific sections

### Chat Interface Design

**Layout**
- Split view: Research summary (left/top), Chat (right/bottom)
- Chat messages with clear AI vs User distinction
- Input at bottom with send button
- Suggested prompts as quick-action chips

**Conversation Features**
- Message history persists
- AI has context of all previous inputs
- Can ask to elaborate on any section
- Can provide additional context

**Suggested Prompts**
- "Tell me more about the project context"
- "What metrics would strengthen this?"
- "How can I better explain my role?"
- "What's the most compelling angle?"

### AI Interaction Patterns

**Streaming Responses**
- Show response as it's generated
- Typing indicator before stream starts
- Graceful handling of slow responses
- Cancel button for long generations

**Error Handling**
- Retry logic for transient failures
- Fallback message if AI unavailable
- Rate limit messaging (if applicable)

**Token Management**
- Track tokens per session
- Warn user if approaching limits
- Summarize long conversations to save context

## Edge Cases

### Input Handling
- **User skips optional fields**: Generate with available info, suggest they add more
- **Very short answers**: Prompt for elaboration before proceeding
- **Very long answers**: Accept but summarize for AI context
- **User navigates away mid-wizard**: Save progress to localStorage

### AI Response
- **AI response is generic**: Offer specific prompts to improve
- **AI misunderstands context**: Allow user to correct and regenerate
- **Response takes too long**: Show timeout message with retry option
- **Rate limit hit**: Show friendly message with wait time

### Session Management
- **User returns to incomplete session**: Offer to resume or start fresh
- **Multiple browser tabs**: Sync or warn about conflicts
- **Session expires**: Graceful re-authentication without data loss

## Interaction Patterns

### Progress Saving
- Auto-save wizard progress on each step
- Research output saved to database immediately
- Chat history persisted for return visits

### Navigation
- Can go back in wizard to edit previous steps
- Editing earlier step clears later steps (with confirmation)
- Can jump directly to chat from any point

### Feedback Loops
- Thumbs up/down on AI suggestions (future analytics)
- "This isn't quite right" quick action
- "Add more detail" prompt

## Voice & Tone (AI Responses)

### Personality
- Helpful and encouraging, not sycophantic
- Professional but warm
- Direct and actionable
- Acknowledges uncertainty when appropriate

### Language Style
- Second person ("Your project shows...")
- Active voice
- Concise sentences
- Industry-appropriate terminology

### Example Response
```
Based on your input, here's what stands out:

**Key Insights**
• You led a significant redesign that directly impacted conversion rates
• Cross-functional collaboration was central to your approach
• The tight timeline created interesting constraint-driven solutions

**Story Arc Suggestion**
Consider framing this as a "constraint-driven innovation" narrative.
Hiring managers appreciate seeing how designers handle pressure and
limited resources while still delivering impact.

**Questions to Explore**
- What specific user research led to the redesign direction?
- Can you quantify the "significant" conversion improvement?
```

## Constraints

### Performance
- Wizard step transition < 200ms
- AI response start < 2s
- Chat message send < 500ms

### AI Quality
- Responses must be specific to user input (not generic)
- Should not hallucinate project details
- Must maintain context across conversation

### Data Privacy
- User input stored securely
- AI interactions logged for improvement (with consent)
- No sharing of user data in AI training
