import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { ProjectInput, ResearchOutput, CaseStudyContent, CaseStudySection } from '@/types/case-study';
import { DESIGN_METHODS, PROJECT_TYPES } from '@/types/case-study';

const anthropic = new Anthropic();

function buildGenerationPrompt(
  input: ProjectInput,
  research: ResearchOutput | null
): string {
  const { overview, problemGoals, processRole, resultsImpact } = input;

  const projectTypeLabel =
    PROJECT_TYPES.find((t) => t.value === overview.projectType)?.label ||
    overview.projectType;

  const methodLabels = processRole.methods
    .map((m) => DESIGN_METHODS.find((dm) => dm.value === m)?.label || m)
    .join(', ');

  let researchContext = '';
  if (research) {
    researchContext = `
## Research Insights
Executive Summary: ${research.executiveSummary}

Key Insights:
${research.keyInsights.map((i, idx) => `${idx + 1}. ${i}`).join('\n')}

Story Arc Suggestions:
${research.storyArcSuggestions.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}
`;
  }

  return `You are an expert portfolio writer helping product designers create compelling case studies.

Generate a complete, professional case study based on the following project information. Write in first person from the designer's perspective. Be specific, use the actual details provided, and create engaging narrative content.

## Project Information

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
**Would Do Differently:** ${resultsImpact.improvements || 'Not specified'}
${researchContext}

---

Generate a case study with the following sections. Each section should be 2-4 paragraphs of engaging, professional content. Return as JSON:

{
  "sections": [
    {
      "id": "overview",
      "type": "overview",
      "title": "Project Overview",
      "content": "An engaging introduction that hooks the reader and summarizes the project..."
    },
    {
      "id": "challenge",
      "type": "challenge",
      "title": "The Challenge",
      "content": "Deep dive into the problem, user needs, and business context..."
    },
    {
      "id": "approach",
      "type": "approach",
      "title": "My Approach",
      "content": "How you tackled the problem, your process, and methodology..."
    },
    {
      "id": "key_decisions",
      "type": "key_decisions",
      "title": "Key Decisions",
      "content": "Important design decisions and their rationale..."
    },
    {
      "id": "solution",
      "type": "solution",
      "title": "The Solution",
      "content": "What you built/designed and how it addresses the challenge..."
    },
    {
      "id": "results",
      "type": "results",
      "title": "Results & Impact",
      "content": "Outcomes, metrics, and business impact..."
    },
    {
      "id": "reflection",
      "type": "reflection",
      "title": "Reflection",
      "content": "What you learned and would do differently..."
    }
  ]
}

Return ONLY the JSON object, no additional text.`;
}

export async function POST(request: Request) {
  try {
    const { input, research }: { input: ProjectInput; research: ResearchOutput | null } = await request.json();

    if (!input) {
      return NextResponse.json({ error: 'Missing project input' }, { status: 400 });
    }

    const prompt = buildGenerationPrompt(input, research);

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    });

    const textBlock = message.content.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No text response from AI');
    }

    let data;
    try {
      data = JSON.parse(textBlock.text);
    } catch {
      const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        data = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response');
      }
    }

    const caseStudy: CaseStudyContent = {
      metadata: {
        title: input.overview.projectName,
        company: input.overview.companyName,
        role: input.overview.role,
        timeline: {
          start: input.overview.startDate,
          end: input.overview.endDate,
          isOngoing: input.overview.isOngoing,
        },
      },
      sections: data.sections.map((s: any) => ({
        ...s,
        isEdited: false,
        generatedAt: new Date().toISOString(),
      })),
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(caseStudy);
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate case study' },
      { status: 500 }
    );
  }
}
