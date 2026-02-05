'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  ArrowRight,
  Loader2,
  Sparkles,
  Zap,
} from 'lucide-react';

interface QuickInputProps {
  onComplete: (answers: QuickAnswers) => void;
  onGoDeeper: (answers: QuickAnswers) => void;
}

export interface QuickAnswers {
  projectName: string;
  role: string;
  problem: string;
  solution: string;
  outcome: string;
}

const QUESTIONS = [
  {
    id: 'projectName',
    question: "What's the name of your project?",
    placeholder: 'e.g., Mobile Banking Redesign',
    type: 'input',
  },
  {
    id: 'role',
    question: 'What was your role?',
    placeholder: 'e.g., Lead Product Designer at Acme Inc',
    type: 'input',
  },
  {
    id: 'problem',
    question: 'What problem were you solving?',
    placeholder: 'Describe the main challenge or opportunity...',
    type: 'textarea',
  },
  {
    id: 'solution',
    question: 'What did you do?',
    placeholder: 'Briefly describe your approach and what you created...',
    type: 'textarea',
  },
  {
    id: 'outcome',
    question: 'What was the result?',
    placeholder: 'What impact did your work have?',
    type: 'textarea',
  },
];

export function QuickInput({ onComplete, onGoDeeper }: QuickInputProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<QuickAnswers>({
    projectName: '',
    role: '',
    problem: '',
    solution: '',
    outcome: '',
  });
  const [currentValue, setCurrentValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Focus the appropriate input
    setTimeout(() => {
      if (QUESTIONS[currentQuestion].type === 'input') {
        inputRef.current?.focus();
      } else {
        textareaRef.current?.focus();
      }
    }, 100);
  }, [currentQuestion]);

  const handleNext = () => {
    if (!currentValue.trim()) return;

    const questionId = QUESTIONS[currentQuestion].id as keyof QuickAnswers;
    const newAnswers = { ...answers, [questionId]: currentValue.trim() };
    setAnswers(newAnswers);
    setCurrentValue('');

    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // All questions answered - generate quick result
      handleGenerate(newAnswers);
    }
  };

  const handleGenerate = async (finalAnswers: QuickAnswers) => {
    setIsGenerating(true);
    // Small delay to show the generating state
    await new Promise(resolve => setTimeout(resolve, 500));
    onComplete(finalAnswers);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleNext();
    }
  };

  const progress = ((currentQuestion) / QUESTIONS.length) * 100;
  const question = QUESTIONS[currentQuestion];

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
        <p className="text-lg font-medium">Generating your case study...</p>
        <p className="text-sm text-muted-foreground">This only takes a few seconds</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-4">
      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Quick Start</span>
          <span className="font-medium">{currentQuestion + 1} of {QUESTIONS.length}</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question */}
      <div className="space-y-4 py-8">
        <h2 className="text-2xl font-semibold">{question.question}</h2>

        {question.type === 'input' ? (
          <Input
            ref={inputRef}
            value={currentValue}
            onChange={(e) => setCurrentValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={question.placeholder}
            className="text-lg py-6"
            autoFocus
          />
        ) : (
          <Textarea
            ref={textareaRef}
            value={currentValue}
            onChange={(e) => setCurrentValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={question.placeholder}
            className="text-base min-h-[120px]"
            autoFocus
          />
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Press Enter to continue
        </div>
        <Button
          onClick={handleNext}
          disabled={!currentValue.trim()}
          size="lg"
        >
          {currentQuestion === QUESTIONS.length - 1 ? (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate
            </>
          ) : (
            <>
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </div>

      {/* Previous answers */}
      {currentQuestion > 0 && (
        <div className="pt-6 border-t">
          <p className="text-xs text-muted-foreground mb-3">Your answers so far:</p>
          <div className="space-y-2">
            {QUESTIONS.slice(0, currentQuestion).map((q, idx) => (
              <div key={q.id} className="text-sm">
                <span className="text-muted-foreground">{q.question}</span>
                <p className="font-medium truncate">{answers[q.id as keyof QuickAnswers]}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
