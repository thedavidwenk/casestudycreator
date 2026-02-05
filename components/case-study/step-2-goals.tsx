'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WizardNavigation } from '@/components/wizard/wizard-navigation';
import { useCaseStudyStore } from '@/lib/stores/case-study-store';
import { problemGoalsSchema } from '@/lib/validations/case-study';
import { ProblemGoals } from '@/types/case-study';

interface Step2Props {
  onNext: () => void;
  onBack: () => void;
}

export function Step2Goals({ onNext, onBack }: Step2Props) {
  const { problemGoals, setProblemGoals, setCurrentStep } = useCaseStudyStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ProblemGoals>({
    resolver: zodResolver(problemGoalsSchema) as any,
    defaultValues: problemGoals || {
      problem: '',
      businessGoals: '',
      targetUsers: '',
      constraints: '',
    },
  });

  const problemLength = watch('problem')?.length || 0;
  const goalsLength = watch('businessGoals')?.length || 0;
  const usersLength = watch('targetUsers')?.length || 0;

  const onSubmit = (data: ProblemGoals) => {
    setProblemGoals(data);
    setCurrentStep(3);
    onNext();
  };

  const handleBack = () => {
    setCurrentStep(1);
    onBack();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Problem & Goals</h2>
        <p className="text-muted-foreground text-sm">
          What challenge were you trying to solve?
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <Label htmlFor="problem">What problem were you solving? *</Label>
          <span className="text-xs text-muted-foreground">{problemLength}/50 min</span>
        </div>
        <Textarea
          id="problem"
          placeholder="Describe the main problem or opportunity that initiated this project..."
          rows={4}
          {...register('problem')}
        />
        {errors.problem && (
          <p className="text-sm text-destructive">{errors.problem.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <Label htmlFor="businessGoals">What were the business goals? *</Label>
          <span className="text-xs text-muted-foreground">{goalsLength}/30 min</span>
        </div>
        <Textarea
          id="businessGoals"
          placeholder="What did the business hope to achieve? (e.g., increase conversion, reduce support tickets)"
          rows={3}
          {...register('businessGoals')}
        />
        {errors.businessGoals && (
          <p className="text-sm text-destructive">{errors.businessGoals.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <Label htmlFor="targetUsers">Who were the users? *</Label>
          <span className="text-xs text-muted-foreground">{usersLength}/30 min</span>
        </div>
        <Textarea
          id="targetUsers"
          placeholder="Describe your target audience - who would use this product or feature?"
          rows={3}
          {...register('targetUsers')}
        />
        {errors.targetUsers && (
          <p className="text-sm text-destructive">{errors.targetUsers.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="constraints">What constraints did you work within?</Label>
        <Textarea
          id="constraints"
          placeholder="(Optional) Any technical, time, budget, or other constraints?"
          rows={2}
          {...register('constraints')}
        />
      </div>

      <WizardNavigation
        currentStep={2}
        totalSteps={4}
        onBack={handleBack}
        onNext={() => {}}
      />
    </form>
  );
}
