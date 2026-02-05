'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Zap } from 'lucide-react';
import { QuickInput, QuickAnswers } from '@/components/case-study/quick-input';
import { QuickResult } from '@/components/case-study/quick-result';
import { ConversationalInput } from '@/components/case-study/conversational-input';
import { ResearchView } from '@/components/case-study/research-view';
import { CaseStudyEditor } from '@/components/case-study/case-study-editor';
import { useCaseStudyStore } from '@/lib/stores/case-study-store';

type FlowStep = 'input' | 'result' | 'deep' | 'research' | 'editor';

export default function NewCaseStudyPage() {
  const router = useRouter();
  const [step, setStep] = useState<FlowStep>('input');
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [quickAnswers, setQuickAnswers] = useState<QuickAnswers | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);

  const {
    resetWizard,
    setCaseStudyContent,
    caseStudyContent,
    setProjectOverview,
    research,
    setResearch,
    isGeneratingCaseStudy,
    setIsGeneratingCaseStudy,
  } = useCaseStudyStore();

  // Always start fresh
  useEffect(() => {
    resetWizard();
  }, []);

  const handleQuickComplete = (answers: QuickAnswers) => {
    setQuickAnswers(answers);
    setStep('result');
  };

  const handleGenerateFull = async () => {
    if (!quickAnswers) return;

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/generate-from-quick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quickAnswers),
      });

      if (!response.ok) throw new Error('Failed to generate case study');

      const data = await response.json();

      setProjectOverview({
        projectName: quickAnswers.projectName,
        companyName: '',
        role: quickAnswers.role,
        startDate: '',
        endDate: '',
        isOngoing: false,
        projectType: 'product_feature',
      });

      setCaseStudyContent(data);
      setStep('editor');
    } catch (err) {
      console.error('Generate error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGoDeeper = () => {
    setStep('deep');
  };

  const handleChatComplete = (messages: any[], researchData: any) => {
    setChatMessages(messages);

    setProjectOverview({
      projectName: researchData.projectName || quickAnswers?.projectName || 'Untitled Project',
      companyName: researchData.companyName || '',
      role: researchData.role || quickAnswers?.role || 'Product Designer',
      startDate: '',
      endDate: '',
      isOngoing: false,
      projectType: 'product_feature',
    });

    setResearch({
      executiveSummary: researchData.executiveSummary,
      keyInsights: researchData.keyInsights,
      storyArcSuggestions: researchData.storyArcSuggestions,
      highlightOpportunities: researchData.highlightOpportunities,
      questionsToConsider: researchData.questionsToConsider,
      generatedAt: researchData.generatedAt,
    });

    setStep('research');
  };

  const handleGenerateFromResearch = async () => {
    if (!research) return;

    setError(null);
    setIsGeneratingCaseStudy(true);

    try {
      const response = await fetch('/api/ai/generate-from-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: chatMessages, research }),
      });

      if (!response.ok) throw new Error('Failed to generate case study');

      const data = await response.json();
      setCaseStudyContent(data);
      setStep('editor');
    } catch (err) {
      console.error('Generate error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGeneratingCaseStudy(false);
    }
  };

  const handleStartOver = () => {
    resetWizard();
    setQuickAnswers(null);
    setChatMessages([]);
    setStep('input');
    setError(null);
  };

  const renderContent = () => {
    if (step === 'editor' && caseStudyContent) {
      return (
        <CaseStudyEditor
          onBack={() => setStep(research ? 'research' : 'result')}
          onSave={() => {}}
          isSaving={false}
          isSaved={true}
          onContentChange={() => {}}
        />
      );
    }

    if (step === 'research' && research) {
      return (
        <ResearchView
          onBack={() => setStep('deep')}
          onStartOver={handleStartOver}
          onGenerate={handleGenerateFromResearch}
          isGenerating={isGeneratingCaseStudy}
        />
      );
    }

    if (step === 'deep') {
      return <ConversationalInput onComplete={handleChatComplete} />;
    }

    if (step === 'result' && quickAnswers) {
      return (
        <QuickResult
          answers={quickAnswers}
          projectStatus="pre_definition"
          onGoDeeper={handleGoDeeper}
          onGenerateFull={handleGenerateFull}
          onSave={() => {}}
          isGenerating={isGenerating}
          isSaving={false}
          isSaved={true}
        />
      );
    }

    return (
      <QuickInput
        onComplete={handleQuickComplete}
        onGoDeeper={() => {}}
      />
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" asChild>
          <Link href="/case-studies">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Link>
        </Button>
        {step !== 'input' && (
          <Button variant="ghost" onClick={handleStartOver}>
            Start Over
          </Button>
        )}
      </div>

      {step === 'input' && (
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
            <Zap className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">New Case Study</h1>
          <p className="text-muted-foreground">
            Answer 5 quick questions to get started.
          </p>
        </div>
      )}

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-4">
            <p className="text-sm text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-hidden">
        <CardContent className={step === 'deep' ? 'p-0' : 'p-6'}>
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}
