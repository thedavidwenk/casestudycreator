import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { ResearchOutput, CaseStudyContent, CaseStudyImage } from '@/types/case-study';

const anthropic = new Anthropic();

export async function POST(request: Request) {
  try {
    const { messages, research }: { messages: any[]; research: ResearchOutput & { projectName?: string; companyName?: string; role?: string } } = await request.json();

    // Extract all images from messages
    const extractedImages: CaseStudyImage[] = [];
    messages.forEach((msg: any) => {
      if (msg.images && msg.images.length > 0) {
        msg.images.forEach((img: any) => {
          extractedImages.push({
            id: crypto.randomUUID(),
            data: img.data,
            mediaType: img.mediaType,
            name: img.name,
            caption: '',
          });
        });
      }
    });

    // Build conversation transcript
    const transcript = messages
      .map((msg: any) => {
        const role = msg.role === 'user' ? 'Designer' : 'Consultant';
        let text = msg.content || '';
        if (msg.images && msg.images.length > 0) {
          text += ` [Shared ${msg.images.length} image(s): ${msg.images.map((i: any) => i.name).join(', ')}]`;
        }
        return `${role}: ${text}`;
      })
      .join('\n\n');

    const prompt = `Based on this conversation with a product designer and the research insights, generate a complete professional case study.

CONVERSATION:
${transcript}

RESEARCH INSIGHTS:
- Executive Summary: ${research.executiveSummary}
- Key Insights: ${research.keyInsights.join('; ')}
- Story Suggestions: ${research.storyArcSuggestions.join('; ')}
- Highlights: ${research.highlightOpportunities.join('; ')}

---

Write a compelling case study with these sections. Write in first person from the designer's perspective. Be specific, engaging, and use actual details from the conversation. Each section should be 2-4 paragraphs.

Return as JSON:
{
  "sections": [
    {
      "id": "overview",
      "type": "overview",
      "title": "Project Overview",
      "content": "An engaging introduction..."
    },
    {
      "id": "challenge",
      "type": "challenge",
      "title": "The Challenge",
      "content": "The problem and context..."
    },
    {
      "id": "approach",
      "type": "approach",
      "title": "My Approach",
      "content": "How I tackled the problem..."
    },
    {
      "id": "key_decisions",
      "type": "key_decisions",
      "title": "Key Decisions",
      "content": "Important design decisions..."
    },
    {
      "id": "solution",
      "type": "solution",
      "title": "The Solution",
      "content": "What was built..."
    },
    {
      "id": "results",
      "type": "results",
      "title": "Results & Impact",
      "content": "Outcomes and metrics..."
    },
    {
      "id": "reflection",
      "type": "reflection",
      "title": "Reflection",
      "content": "Learnings and growth..."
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
        throw new Error('Failed to parse response');
      }
    }

    // Extract project info from research (which got it from conversation)
    const projectName = (research as any).projectName || 'Untitled Project';
    const companyName = (research as any).companyName || '';
    const role = (research as any).role || 'Product Designer';

    const caseStudy: CaseStudyContent = {
      metadata: {
        title: projectName,
        company: companyName,
        role: role,
        timeline: {
          start: '',
          end: '',
          isOngoing: false,
        },
      },
      sections: data.sections.map((s: any) => ({
        ...s,
        isEdited: false,
        generatedAt: new Date().toISOString(),
      })),
      images: extractedImages,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(caseStudy);
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate' },
      { status: 500 }
    );
  }
}
