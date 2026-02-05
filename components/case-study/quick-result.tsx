'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Sparkles,
  ArrowRight,
  MessageSquare,
  Loader2,
  CheckCircle2,
  Lightbulb,
  Target,
  Zap,
  Save,
  CheckCircle,
} from 'lucide-react';
import { ProjectStatus } from '@/lib/stores/saved-case-studies-store';

interface QuickAnswers {
  projectName: string;
  role: string;
  problem: string;
  solution: string;
  outcome: string;
}

interface QuickResultProps {
  answers: QuickAnswers;
  projectStatus: ProjectStatus;
  onGoDeeper: () => void;
  onGenerateFull: () => void;
  onSave: () => void;
  isGenerating?: boolean;
  isSaving?: boolean;
  isSaved?: boolean;
}

interface QuickResearch {
  headline: string;
  summary: string;
  strengths: string[];
  suggestions: string[];
}

export function QuickResult({
  answers,
  projectStatus,
  onGoDeeper,
  onGenerateFull,
  onSave,
  isGenerating,
  isSaving,
  isSaved,
}: QuickResultProps) {
  const [research, setResearch] = useState<QuickResearch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateQuickResearch();
  }, []);

  const generateQuickResearch = async () => {
    try {
      const response = await fetch('/api/ai/quick-research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(answers),
      });

      if (response.ok) {
        const data = await response.json();
        setResearch(data);
      }
    } catch (error) {
      console.error('Failed to generate quick research:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
        <p className="text-lg font-medium">Analyzing your project...</p>
        <p className="text-sm text-muted-foreground">Creating your case study preview</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-4">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30">
          <CheckCircle2 className="w-6 h-6 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold">{answers.projectName}</h2>
        <p className="text-muted-foreground">{answers.role}</p>
      </div>

      {/* Save Status Banner */}
      <Card className={`${isSaved ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' : 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800'}`}>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isSaved ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-800 dark:text-green-400">Project Saved</p>
                    <p className="text-sm text-green-600 dark:text-green-500">Your case study draft is saved to the database</p>
                  </div>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5 text-amber-600" />
                  <div>
                    <p className="font-medium text-amber-800 dark:text-amber-400">Not Saved Yet</p>
                    <p className="text-sm text-amber-600 dark:text-amber-500">Save your project to continue later</p>
                  </div>
                </>
              )}
            </div>
            {!isSaved && (
              <Button onClick={onSave} disabled={isSaving} size="sm">
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Project
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Preview */}
      {research && (
        <>
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="pt-6">
              <p className="text-lg font-medium mb-2">{research.headline}</p>
              <p className="text-muted-foreground">{research.summary}</p>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Target className="w-4 h-4 text-green-600" />
                  What's Working
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-2">
                  {research.strengths.map((strength, idx) => (
                    <li key={idx} className="text-sm flex gap-2">
                      <span className="text-green-600">✓</span>
                      {strength}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-600" />
                  Could Be Stronger
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-2">
                  {research.suggestions.map((suggestion, idx) => (
                    <li key={idx} className="text-sm flex gap-2">
                      <span className="text-amber-600">→</span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Actions */}
      <div className="space-y-3 pt-4">
        <Button
          onClick={onGenerateFull}
          className="w-full"
          size="lg"
          disabled={isGenerating}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating & Saving...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 mr-2" />
              Generate Case Study Now
            </>
          )}
        </Button>

        <Button
          onClick={onGoDeeper}
          variant="outline"
          className="w-full"
          size="lg"
          disabled={isGenerating || isSaving}
        >
          <MessageSquare className="w-4 h-4 mr-2" />
          Add More Details
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          {isSaved
            ? 'Your project is saved. Generate now or add more details for a richer case study.'
            : 'Save your project first, or generate/add details to auto-save.'}
        </p>
      </div>
    </div>
  );
}
