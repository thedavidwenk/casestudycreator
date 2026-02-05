'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { WizardNavigation } from '@/components/wizard/wizard-navigation';
import { useCaseStudyStore } from '@/lib/stores/case-study-store';
import { projectOverviewSchema } from '@/lib/validations/case-study';
import { PROJECT_TYPES, ProjectOverview } from '@/types/case-study';

interface Step1Props {
  onNext: () => void;
}

export function Step1Overview({ onNext }: Step1Props) {
  const { projectOverview, setProjectOverview, setCurrentStep } = useCaseStudyStore();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProjectOverview>({
    resolver: zodResolver(projectOverviewSchema) as any,
    defaultValues: projectOverview || {
      projectName: '',
      companyName: '',
      role: '',
      startDate: '',
      endDate: '',
      isOngoing: false,
      projectType: 'app_design',
    },
  });

  const isOngoing = watch('isOngoing');

  const onSubmit = (data: ProjectOverview) => {
    setProjectOverview(data);
    setCurrentStep(2);
    onNext();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Project Overview</h2>
        <p className="text-muted-foreground text-sm">
          Tell us about the project you worked on.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="projectName">Project Name *</Label>
          <Input
            id="projectName"
            placeholder="e.g., Mobile Banking Redesign"
            {...register('projectName')}
          />
          {errors.projectName && (
            <p className="text-sm text-destructive">{errors.projectName.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="companyName">Company / Client</Label>
          <Input
            id="companyName"
            placeholder="e.g., Acme Inc."
            {...register('companyName')}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="role">Your Role *</Label>
          <Input
            id="role"
            placeholder="e.g., Lead Product Designer"
            {...register('role')}
          />
          {errors.role && (
            <p className="text-sm text-destructive">{errors.role.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="projectType">Project Type *</Label>
          <Select
            defaultValue={projectOverview?.projectType || 'app_design'}
            onValueChange={(value) => setValue('projectType', value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {PROJECT_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.projectType && (
            <p className="text-sm text-destructive">{errors.projectType.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startDate">Start Date *</Label>
          <Input
            id="startDate"
            type="month"
            {...register('startDate')}
          />
          {errors.startDate && (
            <p className="text-sm text-destructive">{errors.startDate.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="endDate">End Date</Label>
          <Input
            id="endDate"
            type="month"
            disabled={isOngoing}
            {...register('endDate')}
          />
          <div className="flex items-center space-x-2 mt-2">
            <Checkbox
              id="isOngoing"
              checked={isOngoing}
              onCheckedChange={(checked) => setValue('isOngoing', checked as boolean)}
            />
            <Label htmlFor="isOngoing" className="text-sm font-normal">
              This project is ongoing
            </Label>
          </div>
        </div>
      </div>

      <WizardNavigation
        currentStep={1}
        totalSteps={4}
        onBack={() => {}}
        onNext={() => {}}
      />
    </form>
  );
}
