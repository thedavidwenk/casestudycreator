import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { ProjectInput, ResearchOutput } from '@/types/case-study';
import { DESIGN_METHODS, PROJECT_TYPES } from '@/types/case-study';

const anthropic = new Anthropic();

function buildResearchPrompt(input: ProjectInput): string {
  const { overview, problemGoals, processRole, resultsImpact } = input;

  const projectTypeLabel =
    PROJECT_TYPES.find((t) => t.value === overview.projectType)?.label ||
    overview.projectType;

  const methodLabels = processRole.methods
    .map((m) => DESIGN_METHODS.find((dm) => dm.value === m)?.label || m)
    .join(', ');

  return `You are an expert portfolio consultant helping product designers create compelling case studies for job applications.

Analyze the following project information and provide structured research insights that will help the designer write a standout case study.

## Project Information

**Project Name:** ${overview.projectName}
**Company:** ${overview.companyName || 'Not specified'}
**Role:** ${overview.role}
**Project Type:** ${projectTypeLabel}
**Timeline:** ${overview.startDate} to ${overview.isOngoing ? 'Present (Ongoing)' : overview.endDate || 'Not specified'}

**Problem Statement:**
${problemGoals.problem}

**Business Goals:**
${problemGoals.businessGoals}

**Target Users:**
${problemGoals.targetUsers}

**Constraints:**
${problemGoals.constraints || 'None specified'}

**Designer's Role:**
${processRole.roleDetails}

**Methods Used:** ${methodLabels || 'Not specified'}

**Collaboration:**
${processRole.collaboration}

**Challenges Faced:**
${processRole.challenges}

**Outcome:**
${resultsImpact.outcome}

**Metrics/Results:**
${resultsImpact.metrics || 'Not specified'}

**Key Learnings:**
${resultsImpact.learnings}

**What Would They Do Differently:**
${resultsImpact.improvements || 'Not specified'}

---

Based on this information, provide your analysis in the following JSON format:

{
  "executiveSummary": "A 2-3 sentence compelling summary of this project that highlights impact and the designer's unique contribution. Written in third person.",
  "keyInsights": [
    "3-5 key insights about what makes this project interesting or valuable for a portfolio"
  ],
  "storyArcSuggestions": [
    "2-3 narrative angles or story structures the designer could use to present this case study"
  ],
  "highlightOpportunities": [
    "3-4 specific moments, decisions, or achievements worth highlighting in the case study"
  ],
  "questionsToConsider": [
    "3-5 probing questions that could help the designer add more depth or clarity to their case study"
  ]
}

Return ONLY the JSON object, no additional text or markdown formatting.`;
}

export async function POST(request: Request) {
  try {
    const input: ProjectInput = await request.json();

    // Validate required fields
    if (!input.overview || !input.problemGoals || !input.processRole || !input.resultsImpact) {
      return NextResponse.json(
        { error: 'Missing required project data' },
        { status: 400 }
      );
    }

    const prompt = buildResearchPrompt(input);

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    // Extract text content
    const textBlock = message.content.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No text response from AI');
    }

    // Parse JSON response
    let researchData;
    try {
      researchData = JSON.parse(textBlock.text);
    } catch {
      // Try to extract JSON from the response if it has extra text
      const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        researchData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse AI response as JSON');
      }
    }

    const research: ResearchOutput = {
      executiveSummary: researchData.executiveSummary || '',
      keyInsights: researchData.keyInsights || [],
      storyArcSuggestions: researchData.storyArcSuggestions || [],
      highlightOpportunities: researchData.highlightOpportunities || [],
      questionsToConsider: researchData.questionsToConsider || [],
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(research);
  } catch (error) {
    console.error('Research generation error:', error);

    if (error instanceof Anthropic.APIError) {
      if (error.status === 401) {
        return NextResponse.json(
          { error: 'Invalid API key. Please check your ANTHROPIC_API_KEY.' },
          { status: 401 }
        );
      }
      return NextResponse.json(
        { error: `AI service error: ${error.message}` },
        { status: error.status || 500 }
      );
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate research' },
      { status: 500 }
    );
  }
}
