'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Lightbulb,
  BookOpen,
  Star,
  HelpCircle,
  RefreshCw,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useCaseStudyStore } from '@/lib/stores/case-study-store';
import { ResearchChat } from './research-chat';

interface ResearchViewProps {
  onBack: () => void;
  onStartOver: () => void;
  onGenerate: () => void;
  isGenerating?: boolean;
}

export function ResearchView({ onBack, onStartOver, onGenerate, isGenerating }: ResearchViewProps) {
  const { research, projectOverview } = useCaseStudyStore();
  const [showChat, setShowChat] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    insights: true,
    storyArcs: true,
    highlights: true,
    questions: true,
  });

  if (!research) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No research generated yet.</p>
        <Button onClick={onBack} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Research Results</h2>
        <p className="text-muted-foreground text-sm">
          AI-generated insights for{' '}
          <span className="font-medium">{projectOverview?.projectName || 'your project'}</span>
        </p>
      </div>

      {/* Executive Summary */}
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="pt-6">
          <p className="text-base leading-relaxed">{research.executiveSummary}</p>
        </CardContent>
      </Card>

      {/* Key Insights */}
      <Card>
        <CardHeader
          className="cursor-pointer"
          onClick={() => toggleSection('insights')}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              Key Insights
              <Badge variant="secondary" className="ml-2">
                {research.keyInsights.length}
              </Badge>
            </CardTitle>
            {expandedSections.insights ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </CardHeader>
        {expandedSections.insights && (
          <CardContent className="pt-0">
            <ul className="space-y-3">
              {research.keyInsights.map((insight, index) => (
                <li key={index} className="flex gap-3">
                  <span className="text-muted-foreground text-sm">{index + 1}.</span>
                  <span className="text-sm">{insight}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        )}
      </Card>

      {/* Story Arc Suggestions */}
      <Card>
        <CardHeader
          className="cursor-pointer"
          onClick={() => toggleSection('storyArcs')}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpen className="w-4 h-4 text-blue-500" />
              Story Arc Suggestions
              <Badge variant="secondary" className="ml-2">
                {research.storyArcSuggestions.length}
              </Badge>
            </CardTitle>
            {expandedSections.storyArcs ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </CardHeader>
        {expandedSections.storyArcs && (
          <CardContent className="pt-0">
            <ul className="space-y-3">
              {research.storyArcSuggestions.map((arc, index) => (
                <li key={index} className="flex gap-3">
                  <span className="text-muted-foreground text-sm">{index + 1}.</span>
                  <span className="text-sm">{arc}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        )}
      </Card>

      {/* Highlight Opportunities */}
      <Card>
        <CardHeader
          className="cursor-pointer"
          onClick={() => toggleSection('highlights')}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Star className="w-4 h-4 text-yellow-500" />
              Highlight Opportunities
              <Badge variant="secondary" className="ml-2">
                {research.highlightOpportunities.length}
              </Badge>
            </CardTitle>
            {expandedSections.highlights ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </CardHeader>
        {expandedSections.highlights && (
          <CardContent className="pt-0">
            <ul className="space-y-3">
              {research.highlightOpportunities.map((highlight, index) => (
                <li key={index} className="flex gap-3">
                  <span className="text-muted-foreground text-sm">{index + 1}.</span>
                  <span className="text-sm">{highlight}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        )}
      </Card>

      {/* Questions to Consider */}
      <Card>
        <CardHeader
          className="cursor-pointer"
          onClick={() => toggleSection('questions')}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <HelpCircle className="w-4 h-4 text-purple-500" />
              Questions to Consider
              <Badge variant="secondary" className="ml-2">
                {research.questionsToConsider.length}
              </Badge>
            </CardTitle>
            {expandedSections.questions ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </CardHeader>
        {expandedSections.questions && (
          <CardContent className="pt-0">
            <ul className="space-y-3">
              {research.questionsToConsider.map((question, index) => (
                <li key={index} className="flex gap-3">
                  <span className="text-muted-foreground text-sm">{index + 1}.</span>
                  <span className="text-sm">{question}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        )}
      </Card>

      {/* Chat Section */}
      {showChat ? (
        <ResearchChat onClose={() => setShowChat(false)} />
      ) : (
        <Card className="border-dashed">
          <CardContent className="pt-6 text-center">
            <MessageSquare className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
            <p className="text-sm text-muted-foreground mb-3">
              Have questions or want to explore specific aspects further?
            </p>
            <Button variant="outline" onClick={() => setShowChat(true)}>
              <MessageSquare className="w-4 h-4 mr-2" />
              Chat with AI
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onBack}>
          Edit Inputs
        </Button>
        <Button variant="outline" onClick={onStartOver}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Start Over
        </Button>
        <div className="flex-1" />
        <Button onClick={onGenerate} disabled={isGenerating}>
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Case Study
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
