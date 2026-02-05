import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { ResearchOutput } from '@/types/case-study';

const anthropic = new Anthropic();

export async function POST(request: Request) {
  try {
    const { messages } = await request.json();

    // Build conversation transcript
    const transcript = messages
      .map((msg: any) => {
        const role = msg.role === 'user' ? 'Designer' : 'Consultant';
        let text = msg.content || '';
        if (msg.images && msg.images.length > 0) {
          text += ` [Shared ${msg.images.length} image(s)]`;
        }
        return `${role}: ${text}`;
      })
      .join('\n\n');

    const prompt = `Based on this conversation with a product designer about their project, generate structured research insights for their case study.

CONVERSATION:
${transcript}

---

Generate insights in this exact JSON format:

{
  "projectName": "extracted project name",
  "companyName": "extracted company name or empty string",
  "role": "their role on the project",
  "executiveSummary": "A 2-3 sentence compelling summary highlighting impact and the designer's unique contribution. Written in third person.",
  "keyInsights": [
    "3-5 key insights about what makes this project interesting or valuable"
  ],
  "storyArcSuggestions": [
    "2-3 narrative angles or story structures for presenting this case study"
  ],
  "highlightOpportunities": [
    "3-4 specific moments, decisions, or achievements worth highlighting"
  ],
  "questionsToConsider": [
    "2-3 questions that could add more depth (based on gaps in the conversation)"
  ]
}

Return ONLY the JSON object.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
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
        throw new Error('Failed to parse response');
      }
    }

    const research: ResearchOutput & { projectName: string; companyName: string; role: string } = {
      projectName: data.projectName || 'Untitled Project',
      companyName: data.companyName || '',
      role: data.role || 'Product Designer',
      executiveSummary: data.executiveSummary || '',
      keyInsights: data.keyInsights || [],
      storyArcSuggestions: data.storyArcSuggestions || [],
      highlightOpportunities: data.highlightOpportunities || [],
      questionsToConsider: data.questionsToConsider || [],
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(research);
  } catch (error) {
    console.error('Research generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate research' },
      { status: 500 }
    );
  }
}
