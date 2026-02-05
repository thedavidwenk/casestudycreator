'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { WizardNavigation } from '@/components/wizard/wizard-navigation';
import { useCaseStudyStore } from '@/lib/stores/case-study-store';
import { processRoleSchema } from '@/lib/validations/case-study';
import { DESIGN_METHODS, ProcessRole } from '@/types/case-study';

interface Step3Props {
  onNext: () => void;
  onBack: () => void;
}

export function Step3Process({ onNext, onBack }: Step3Props) {
  const { processRole, setProcessRole, setCurrentStep } = useCaseStudyStore();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<ProcessRole>({
    resolver: zodResolver(processRoleSchema) as any,
    defaultValues: processRole || {
      roleDetails: '',
      methods: [],
      collaboration: '',
      challenges: '',
    },
  });

  const roleLength = watch('roleDetails')?.length || 0;
  const collabLength = watch('collaboration')?.length || 0;
  const challengesLength = watch('challenges')?.length || 0;

  const onSubmit = (data: ProcessRole) => {
    setProcessRole(data);
    setCurrentStep(4);
    onNext();
  };

  const handleBack = () => {
    setCurrentStep(2);
    onBack();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Process & Role</h2>
        <p className="text-muted-foreground text-sm">
          How did you approach this project?
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <Label htmlFor="roleDetails">Describe your specific role *</Label>
          <span className="text-xs text-muted-foreground">{roleLength}/50 min</span>
        </div>
        <Textarea
          id="roleDetails"
          placeholder="What were your specific responsibilities? What decisions did you own?"
          rows={4}
          {...register('roleDetails')}
        />
        {errors.roleDetails && (
          <p className="text-sm text-destructive">{errors.roleDetails.message}</p>
        )}
      </div>

      <div className="space-y-3">
        <Label>What methods did you use? *</Label>
        <Controller
          name="methods"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {DESIGN_METHODS.map((method) => (
                <div key={method.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={method.value}
                    checked={field.value?.includes(method.value)}
                    onCheckedChange={(checked) => {
                      const current = field.value || [];
                      if (checked) {
                        field.onChange([...current, method.value]);
                      } else {
                        field.onChange(current.filter((v) => v !== method.value));
                      }
                    }}
                  />
                  <Label htmlFor={method.value} className="text-sm font-normal">
                    {method.label}
                  </Label>
                </div>
              ))}
            </div>
          )}
        />
        {errors.methods && (
          <p className="text-sm text-destructive">{errors.methods.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <Label htmlFor="collaboration">How did you collaborate? *</Label>
          <span className="text-xs text-muted-foreground">{collabLength}/30 min</span>
        </div>
        <Textarea
          id="collaboration"
          placeholder="Who did you work with? How did you coordinate with engineers, PMs, stakeholders?"
          rows={3}
          {...register('collaboration')}
        />
        {errors.collaboration && (
          <p className="text-sm text-destructive">{errors.collaboration.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <Label htmlFor="challenges">What challenges did you face? *</Label>
          <span className="text-xs text-muted-foreground">{challengesLength}/30 min</span>
        </div>
        <Textarea
          id="challenges"
          placeholder="What obstacles or difficulties did you encounter? How did you overcome them?"
          rows={3}
          {...register('challenges')}
        />
        {errors.challenges && (
          <p className="text-sm text-destructive">{errors.challenges.message}</p>
        )}
      </div>

      <WizardNavigation
        currentStep={3}
        totalSteps={4}
        onBack={handleBack}
        onNext={() => {}}
      />
    </form>
  );
}
