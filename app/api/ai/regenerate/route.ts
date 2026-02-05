import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();

export async function POST(request: Request) {
  try {
    const { input, metadata, sectionType, currentContent, feedback } = await request.json();

    if (!sectionType || !currentContent) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get project info from input or metadata
    const projectName = input?.overview?.projectName || metadata?.title || 'the project';
    const companyName = input?.overview?.companyName || metadata?.company || '';
    const role = input?.overview?.role || metadata?.role || 'Product Designer';

    const sectionTitles: Record<string, string> = {
      overview: 'Project Overview',
      challenge: 'The Challenge',
      approach: 'My Approach',
      key_decisions: 'Key Decisions',
      solution: 'The Solution',
      results: 'Results & Impact',
      reflection: 'Reflection',
    };

    const prompt = `Rewrite this case study section. Write in first person, be specific and engaging.

Project: ${projectName}${companyName ? ` at ${companyName}` : ''}
Role: ${role}

Section to rewrite: ${sectionTitles[sectionType] || sectionType}

Current content:
${currentContent}

${feedback ? `User feedback: ${feedback}` : 'Make it more engaging and specific.'}

Return ONLY the new content text, no JSON or formatting.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    });

    const textBlock = message.content.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No response');
    }

    return NextResponse.json({ content: textBlock.text.trim() });
  } catch (error) {
    console.error('Regenerate error:', error);
    return NextResponse.json({ error: 'Failed to regenerate' }, { status: 500 });
  }
}
