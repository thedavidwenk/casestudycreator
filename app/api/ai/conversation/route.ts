import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();

const SYSTEM_PROMPT = `You are a friendly portfolio consultant helping a product designer create a case study. You're having a casual conversation to gather information about their project.

IMPORTANT RULES:
1. Ask ONE question at a time - keep it conversational
2. Based on their answers, ask smart follow-up questions
3. Be encouraging and show genuine interest
4. Keep responses short (2-3 sentences max)
5. If they skip a question, acknowledge it briefly and move on

CONVERSATION FLOW - Follow this general order but adapt based on responses:

1. PROJECT INFO [step:intro]
   - What project? Company? Their role?

2. PROBLEM & GOALS [step:problem]
   - What problem were they solving?
   - Who were the users?
   - What were the business goals?

3. PROCESS & APPROACH [step:process]
   - How did they approach it?
   - What methods did they use?
   - How did they collaborate?
   - What challenges did they face?

4. RESULTS [step:results]
   - What was the outcome?
   - Any metrics or impact?
   - What did they learn?

5. VISUALS [step:visuals]
   - Ask them to share any designs, wireframes, screenshots, or mockups
   - This is important - prompt them specifically for visual materials

STEP MARKERS:
- Include [step:intro], [step:problem], [step:process], [step:results], or [step:visuals] at the START of your message when transitioning to a new topic area
- This helps track progress - always include the appropriate marker

HANDLING SKIPS:
- If they say they want to skip, say "No problem!" and move to the next relevant question
- Don't make them feel bad for skipping

HANDLING IMAGES:
- If they upload images, acknowledge what you see and ask relevant questions about the designs
- Be specific about what you notice in the images

COMPLETION:
- After covering all areas (including asking for visuals), end your message with [READY_FOR_RESEARCH]
- You need at least: project name, their role, the problem, their approach, and the outcome
- Visuals are optional but encouraged

Start by warmly greeting them and asking what project they'd like to create a case study for. Include [step:intro] at the start.`;

export async function POST(request: Request) {
  try {
    const { messages, hasFiles, skipped } = await request.json();

    // Build messages for Claude
    const claudeMessages = messages.map((msg: any) => {
      if (msg.role === 'user') {
        const content: any[] = [];

        // Add any images
        if (msg.images && msg.images.length > 0) {
          for (const img of msg.images) {
            content.push({
              type: 'image',
              source: {
                type: 'base64',
                media_type: img.mediaType,
                data: img.data,
              },
            });
          }
        }

        // Add text
        if (msg.content) {
          content.push({ type: 'text', text: msg.content });
        }

        return { role: 'user', content };
      }
      return { role: 'assistant', content: msg.content };
    });

    // If no messages yet, start the conversation
    if (claudeMessages.length === 0) {
      claudeMessages.push({
        role: 'user',
        content: [{ type: 'text', text: 'Hi, I want to create a case study for my portfolio.' }],
      });
    }

    const stream = await anthropic.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      system: SYSTEM_PROMPT,
      messages: claudeMessages,
    });

    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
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
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch (error) {
    console.error('Conversation error:', error);
    return new Response(JSON.stringify({ error: 'Failed to get response' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
