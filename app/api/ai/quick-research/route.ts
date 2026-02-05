import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();

export async function POST(request: Request) {
  try {
    const { projectName, role, problem, solution, outcome } = await request.json();

    const prompt = `You're a portfolio consultant. Based on this quick project summary, provide instant feedback.

PROJECT: ${projectName}
ROLE: ${role}
PROBLEM: ${problem}
SOLUTION: ${solution}
OUTCOME: ${outcome}

Respond in JSON format:
{
  "headline": "A compelling one-line hook for this case study (10-15 words)",
  "summary": "2-3 sentence executive summary of the project written in third person",
  "strengths": [
    "3 things that are already strong/compelling about this project"
  ],
  "suggestions": [
    "3 things that could make this case study stronger (specific, actionable)"
  ]
}

Keep strengths encouraging. Keep suggestions constructive and specific.
Return ONLY the JSON.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 800,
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

    return NextResponse.json(data);
  } catch (error) {
    console.error('Quick research error:', error);
    return NextResponse.json(
      { error: 'Failed to generate' },
      { status: 500 }
    );
  }
}
