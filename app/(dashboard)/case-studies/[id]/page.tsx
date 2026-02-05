'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, Save, CheckCircle2 } from 'lucide-react';
import { QuickResult } from '@/components/case-study/quick-result';
import { ConversationalInput } from '@/components/case-study/conversational-input';
import { ResearchView } from '@/components/case-study/research-view';
import { CaseStudyEditor } from '@/components/case-study/case-study-editor';
import { useCaseStudyStore } from '@/lib/stores/case-study-store';
import { useSavedCaseStudiesStore, ProjectStatus, SavedCaseStudy, QuickAnswers } from '@/lib/stores/saved-case-studies-store';

type FlowStep = 'loading' | 'quick-result' | 'deep' | 'research' | 'editor';

export default function CaseStudyPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [step, setStep] = useState<FlowStep>('loading');
  const [caseStudy, setCaseStudy] = useState<SavedCaseStudy | null>(null);
  const [quickAnswers, setQuickAnswers] = useState<QuickAnswers | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isGeneratingFull, setIsGeneratingFull] = useState(false);
  const [projectStatus, setProjectStatus] = useState<ProjectStatus>('pre_definition');
  const [isSaved, setIsSaved] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const projectIdRef = useRef<string>(id);

  const {
    research,
    setResearch,
    caseStudyContent,
    isGeneratingCaseStudy,
    setIsGeneratingCaseStudy,
    setCaseStudyContent,
    setProjectOverview,
    resetWizard,
  } = useCaseStudyStore();

  const {
    updateProjectStatus,
    updateProjectContent,
    updateProjectChatAndResearch,
  } = useSavedCaseStudiesStore();

  // Load case study on mount
  useEffect(() => {
    loadCaseStudy();
  }, [id]);

  const loadCaseStudy = async () => {
    try {
      const response = await fetch(`/api/case-studies/${id}`);
      if (!response.ok) {
        if (response.status === 404) {
          setError('Case study not found');
          return;
        }
        throw new Error('Failed to load case study');
      }

      const data: SavedCaseStudy = await response.json();
      setCaseStudy(data);
      setQuickAnswers(data.quickAnswers);
      setProjectStatus(data.status);
      projectIdRef.current = data.id;

      // Restore chat messages and research if they exist
      if (data.chatMessages) {
        setChatMessages(data.chatMessages);
      }
      if (data.research) {
        setResearch(data.research);
      }

      // Determine which step to show based on status and content
      if (data.content) {
        setCaseStudyContent(data.content);
        setStep('editor');
      } else if (data.research) {
        // Has research data, show research view
        setStep('research');
      } else if (data.status === 'detail_planning') {
        setStep('deep');
      } else {
        setStep('quick-result');
      }

      setIsSaved(true);
    } catch (err) {
      console.error('Load error:', err);
      setError('Failed to load case study');
    }
  };

  const handleSaveProject = async () => {
    // Project already exists, just mark as saved
    setIsSaved(true);
  };

  const handleGenerateFromQuick = async () => {
    if (!quickAnswers) return;

    setIsGeneratingFull(true);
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

      // Save content to database
      await updateProjectContent(projectIdRef.current, data);

      setIsSaved(true);
      setProjectStatus('finished');
      setStep('editor');
    } catch (err) {
      console.error('Generate error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGeneratingFull(false);
    }
  };

  const handleGoDeeper = async () => {
    setIsSaving(true);
    setError(null);

    try {
      await updateProjectStatus(projectIdRef.current, 'detail_planning');
      setIsSaved(true);
      setProjectStatus('detail_planning');
      setStep('deep');
    } catch (err) {
      setError('Failed to update project');
      console.error('Go deeper error:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleChatComplete = async (messages: any[], researchData: any) => {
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

    const researchToSave = {
      executiveSummary: researchData.executiveSummary,
      keyInsights: researchData.keyInsights,
      storyArcSuggestions: researchData.storyArcSuggestions,
      highlightOpportunities: researchData.highlightOpportunities,
      questionsToConsider: researchData.questionsToConsider,
      generatedAt: researchData.generatedAt,
    };

    setResearch(researchToSave);

    // Save chat messages and research to database
    try {
      await updateProjectChatAndResearch(projectIdRef.current, messages, researchToSave);
      setIsSaved(true);
    } catch (err) {
      console.error('Failed to save chat and research:', err);
      setIsSaved(false);
    }

    setStep('research');
  };

  const handleGenerateCaseStudy = async () => {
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

      // Save content to database
      await updateProjectContent(projectIdRef.current, data);

      setIsSaved(true);
      setProjectStatus('finished');
      setStep('editor');
    } catch (err) {
      console.error('Generate error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsGeneratingCaseStudy(false);
    }
  };

  const handleSaveCaseStudy = async () => {
    if (!caseStudyContent) return;

    setIsSaving(true);
    setError(null);

    try {
      await updateProjectContent(projectIdRef.current, caseStudyContent);
      setIsSaved(true);
    } catch (err) {
      console.error('Save error:', err);
      setError('Failed to save case study');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDone = () => {
    resetWizard();
    router.push('/case-studies');
  };

  const renderContent = () => {
    if (step === 'loading') {
      return (
        <div className="flex flex-col items-center justify-center py-16 space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading case study...</p>
        </div>
      );
    }

    if (step === 'editor' || caseStudyContent) {
      return (
        <CaseStudyEditor
          onBack={() => setStep('research')}
          onSave={handleSaveCaseStudy}
          isSaving={isSaving}
          isSaved={isSaved}
          onContentChange={() => setIsSaved(false)}
        />
      );
    }

    if (step === 'research' || research) {
      return (
        <ResearchView
          onBack={() => setStep('deep')}
          onStartOver={() => router.push('/case-studies/new')}
          onGenerate={handleGenerateCaseStudy}
          isGenerating={isGeneratingCaseStudy}
        />
      );
    }

    if (step === 'deep') {
      return <ConversationalInput onComplete={handleChatComplete} />;
    }

    if (step === 'quick-result' && quickAnswers) {
      return (
        <QuickResult
          answers={quickAnswers}
          projectStatus={projectStatus}
          onGoDeeper={handleGoDeeper}
          onGenerateFull={handleGenerateFromQuick}
          onSave={handleSaveProject}
          isGenerating={isGeneratingFull}
          isSaving={isSaving}
          isSaved={isSaved}
        />
      );
    }

    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Unable to load case study content</p>
      </div>
    );
  };

  if (error) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Button variant="ghost" asChild>
          <Link href="/case-studies">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Case Studies
          </Link>
        </Button>
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" asChild>
          <Link href="/case-studies">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          {step !== 'loading' && isSaved && (
            <span className="flex items-center gap-1 text-sm text-green-600">
              <CheckCircle2 className="w-4 h-4" />
              Saved
            </span>
          )}
          {step !== 'loading' && !isSaved && (
            <span className="text-sm text-amber-600 font-medium">
              Unsaved
            </span>
          )}
        </div>
      </div>

      {caseStudy && step !== 'loading' && (
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold">{caseStudy.title}</h1>
          <p className="text-muted-foreground text-sm">
            {caseStudy.quickAnswers?.role}
          </p>
        </div>
      )}

      <Card className="overflow-hidden">
        <CardContent className={step === 'deep' ? 'p-0' : 'p-6'}>
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}
