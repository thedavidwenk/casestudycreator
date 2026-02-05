import Anthropic from '@anthropic-ai/sdk';
import { ProjectInput, ResearchOutput, ChatMessage } from '@/types/case-study';
import { DESIGN_METHODS, PROJECT_TYPES } from '@/types/case-study';

const anthropic = new Anthropic();

function buildSystemPrompt(
  projectInput: ProjectInput | null,
  research: ResearchOutput | null
): string {
  let context = `You are an expert portfolio consultant helping product designers create compelling case studies for job applications. You provide thoughtful, actionable advice that helps designers showcase their work effectively.

Be concise but helpful. Focus on practical suggestions that will make the case study more compelling to hiring managers.`;

  if (projectInput) {
    const { overview, problemGoals, processRole, resultsImpact } = projectInput;

    const projectTypeLabel =
      PROJECT_TYPES.find((t) => t.value === overview.projectType)?.label ||
      overview.projectType;

    const methodLabels = processRole.methods
      .map((m) => DESIGN_METHODS.find((dm) => dm.value === m)?.label || m)
      .join(', ');

    context += `

## Project Context

**Project:** ${overview.projectName}
**Company:** ${overview.companyName || 'Not specified'}
**Role:** ${overview.role}
**Type:** ${projectTypeLabel}
**Timeline:** ${overview.startDate} to ${overview.isOngoing ? 'Present' : overview.endDate || 'Not specified'}

**Problem:** ${problemGoals.problem}
**Business Goals:** ${problemGoals.businessGoals}
**Target Users:** ${problemGoals.targetUsers}
**Constraints:** ${problemGoals.constraints || 'None specified'}

**Designer's Role:** ${processRole.roleDetails}
**Methods:** ${methodLabels || 'Not specified'}
**Collaboration:** ${processRole.collaboration}
**Challenges:** ${processRole.challenges}

**Outcome:** ${resultsImpact.outcome}
**Metrics:** ${resultsImpact.metrics || 'Not specified'}
**Learnings:** ${resultsImpact.learnings}
**Would Do Differently:** ${resultsImpact.improvements || 'Not specified'}`;
  }

  if (research) {
    context += `

## Previously Generated Research

**Executive Summary:** ${research.executiveSummary}

**Key Insights:**
${research.keyInsights.map((i, idx) => `${idx + 1}. ${i}`).join('\n')}

**Story Arc Suggestions:**
${research.storyArcSuggestions.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}

**Highlight Opportunities:**
${research.highlightOpportunities.map((h, idx) => `${idx + 1}. ${h}`).join('\n')}

**Questions to Consider:**
${research.questionsToConsider.map((q, idx) => `${idx + 1}. ${q}`).join('\n')}`;
  }

  return context;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      messages,
      projectInput,
      research,
    }: {
      messages: ChatMessage[];
      projectInput: ProjectInput | null;
      research: ResearchOutput | null;
    } = body;

    if (!messages || messages.length === 0) {
      return new Response('No messages provided', { status: 400 });
    }

    const systemPrompt = buildSystemPrompt(projectInput, research);

    // Convert to Anthropic message format
    const anthropicMessages = messages.map((msg) => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    }));

    // Use streaming
    const stream = await anthropic.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt,
      messages: anthropicMessages,
    });

    // Create a readable stream for the response
    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === 'content_block_delta' &&
              event.delta.type === 'text_delta'
            ) {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (error) {
    console.error('Chat error:', error);

    if (error instanceof Anthropic.APIError) {
      return new Response(
        JSON.stringify({ error: `AI service error: ${error.message}` }),
        { status: error.status || 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Failed to process chat message' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
