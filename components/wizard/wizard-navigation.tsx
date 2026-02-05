'use client';

import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';

interface WizardNavigationProps {
  currentStep: number;
  totalSteps: number;
  onBack: () => void;
  onNext: () => void;
  isNextDisabled?: boolean;
  isLoading?: boolean;
  isFinalStep?: boolean;
}

export function WizardNavigation({
  currentStep,
  totalSteps,
  onBack,
  onNext,
  isNextDisabled = false,
  isLoading = false,
  isFinalStep = false,
}: WizardNavigationProps) {
  return (
    <div className="flex items-center justify-between pt-6 border-t">
      <Button
        type="button"
        variant="ghost"
        onClick={onBack}
        disabled={currentStep === 1 || isLoading}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </Button>

      <span className="text-sm text-muted-foreground">
        Step {currentStep} of {totalSteps}
      </span>

      <Button
        type="submit"
        onClick={onNext}
        disabled={isNextDisabled || isLoading}
      >
        {isLoading ? (
          'Processing...'
        ) : isFinalStep ? (
          <>
            Generate Research
            <Sparkles className="w-4 h-4 ml-2" />
          </>
        ) : (
          <>
            Continue
            <ArrowRight className="w-4 h-4 ml-2" />
          </>
        )}
      </Button>
    </div>
  );
}
