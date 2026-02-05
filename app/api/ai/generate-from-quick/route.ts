import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { CaseStudyContent } from '@/types/case-study';

const anthropic = new Anthropic();

export async function POST(request: Request) {
  try {
    const { projectName, role, problem, solution, outcome } = await request.json();

    const prompt = `Write a complete professional case study based on these inputs. Write in first person from the designer's perspective. Be specific and engaging.

PROJECT: ${projectName}
ROLE: ${role}
PROBLEM: ${problem}
WHAT I DID: ${solution}
OUTCOME: ${outcome}

Generate a case study with these sections. Each section should be 2-3 paragraphs of compelling content that expands on the inputs provided.

Return as JSON:
{
  "sections": [
    {
      "id": "overview",
      "type": "overview",
      "title": "Project Overview",
      "content": "An engaging introduction that hooks the reader..."
    },
    {
      "id": "challenge",
      "type": "challenge",
      "title": "The Challenge",
      "content": "Deep dive into the problem and context..."
    },
    {
      "id": "approach",
      "type": "approach",
      "title": "My Approach",
      "content": "How I tackled the problem..."
    },
    {
      "id": "solution",
      "type": "solution",
      "title": "The Solution",
      "content": "What was built/designed..."
    },
    {
      "id": "results",
      "type": "results",
      "title": "Results & Impact",
      "content": "Outcomes and impact..."
    },
    {
      "id": "reflection",
      "type": "reflection",
      "title": "Reflection",
      "content": "Key learnings..."
    }
  ]
}

Return ONLY the JSON.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    });

    const textBlock = message.content.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No response');
    }

    let data;
    try {
      data = JSON.parse(textBlock.text);
    } catch {
      const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        data = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse');
      }
    }

    // Extract role info (company might be in role like "Lead Designer at Acme")
    const roleMatch = role.match(/^(.+?)\s+at\s+(.+)$/i);
    const extractedRole = roleMatch ? roleMatch[1] : role;
    const company = roleMatch ? roleMatch[2] : '';

    const caseStudy: CaseStudyContent = {
      metadata: {
        title: projectName,
        company: company,
        role: extractedRole,
        timeline: { start: '', end: '', isOngoing: false },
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
      { error: 'Failed to generate' },
      { status: 500 }
    );
  }
}
