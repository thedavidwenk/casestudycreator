'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WizardNavigation } from '@/components/wizard/wizard-navigation';
import { useCaseStudyStore } from '@/lib/stores/case-study-store';
import { resultsImpactSchema } from '@/lib/validations/case-study';
import { ResultsImpact } from '@/types/case-study';

interface Step4Props {
  onNext: () => void;
  onBack: () => void;
  isLoading?: boolean;
}

export function Step4Results({ onNext, onBack, isLoading }: Step4Props) {
  const { resultsImpact, setResultsImpact, setCurrentStep } = useCaseStudyStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResultsImpact>({
    resolver: zodResolver(resultsImpactSchema) as any,
    defaultValues: resultsImpact || {
      outcome: '',
      metrics: '',
      learnings: '',
      improvements: '',
    },
  });

  const outcomeLength = watch('outcome')?.length || 0;
  const learningsLength = watch('learnings')?.length || 0;

  const onSubmit = (data: ResultsImpact) => {
    setResultsImpact(data);
    onNext();
  };

  const handleBack = () => {
    setCurrentStep(3);
    onBack();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Results & Impact</h2>
        <p className="text-muted-foreground text-sm">
          What was the outcome of your work?
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <Label htmlFor="outcome">What was the outcome? *</Label>
          <span className="text-xs text-muted-foreground">{outcomeLength}/50 min</span>
        </div>
        <Textarea
          id="outcome"
          placeholder="Describe what you delivered and its impact on the product/users/business..."
          rows={4}
          {...register('outcome')}
        />
        {errors.outcome && (
          <p className="text-sm text-destructive">{errors.outcome.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="metrics">Any metrics or measurable results?</Label>
        <Textarea
          id="metrics"
          placeholder="(Optional) e.g., 25% increase in conversion, 40% reduction in support tickets, NPS improved by 15 points"
          rows={3}
          {...register('metrics')}
        />
        <p className="text-xs text-muted-foreground">
          Tip: Specific numbers make your case study more compelling to hiring teams.
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <Label htmlFor="learnings">What did you learn? *</Label>
          <span className="text-xs text-muted-foreground">{learningsLength}/30 min</span>
        </div>
        <Textarea
          id="learnings"
          placeholder="Key takeaways, insights, or skills you developed during this project..."
          rows={3}
          {...register('learnings')}
        />
        {errors.learnings && (
          <p className="text-sm text-destructive">{errors.learnings.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="improvements">What would you do differently?</Label>
        <Textarea
          id="improvements"
          placeholder="(Optional) Looking back, what would you change about your approach?"
          rows={2}
          {...register('improvements')}
        />
      </div>

      <WizardNavigation
        currentStep={4}
        totalSteps={4}
        onBack={handleBack}
        onNext={() => {}}
        isFinalStep
        isLoading={isLoading}
      />
    </form>
  );
}
