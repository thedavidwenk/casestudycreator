import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET all case studies
export async function GET() {
  // If no database, return empty array
  if (!prisma) {
    return NextResponse.json([]);
  }

  try {
    const caseStudies = await prisma.caseStudy.findMany({
      orderBy: { updatedAt: 'desc' },
    });

    // Parse JSON fields
    const parsed = caseStudies.map((cs: any) => ({
      id: cs.id,
      title: cs.title,
      status: cs.status,
      quickAnswers: cs.quickAnswers ? JSON.parse(cs.quickAnswers) : null,
      chatMessages: cs.chatMessages ? JSON.parse(cs.chatMessages) : null,
      research: cs.research ? JSON.parse(cs.research) : null,
      content: cs.content ? JSON.parse(cs.content) : null,
      createdAt: cs.createdAt.toISOString(),
      updatedAt: cs.updatedAt.toISOString(),
    }));

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Failed to fetch case studies:', error);
    return NextResponse.json([]);
  }
}

// POST create new case study
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, quickAnswers, status } = body;

    // If no database, return a mock response with generated ID
    if (!prisma) {
      const now = new Date().toISOString();
      return NextResponse.json({
        id: `temp-${Date.now()}`,
        title,
        status: status || 'pre_definition',
        quickAnswers: quickAnswers || null,
        chatMessages: null,
        research: null,
        content: null,
        createdAt: now,
        updatedAt: now,
      });
    }

    const caseStudy = await prisma.caseStudy.create({
      data: {
        title,
        status: status || 'pre_definition',
        quickAnswers: quickAnswers ? JSON.stringify(quickAnswers) : null,
      },
    });

    return NextResponse.json({
      id: caseStudy.id,
      title: caseStudy.title,
      status: caseStudy.status,
      quickAnswers: caseStudy.quickAnswers ? JSON.parse(caseStudy.quickAnswers) : null,
      chatMessages: null,
      research: null,
      content: null,
      createdAt: caseStudy.createdAt.toISOString(),
      updatedAt: caseStudy.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error('Failed to create case study:', error);
    // Return mock response on error
    const body = await request.clone().json().catch(() => ({}));
    const now = new Date().toISOString();
    return NextResponse.json({
      id: `temp-${Date.now()}`,
      title: body.title || 'Untitled',
      status: body.status || 'pre_definition',
      quickAnswers: body.quickAnswers || null,
      chatMessages: null,
      research: null,
      content: null,
      createdAt: now,
      updatedAt: now,
    });
  }
}
