import { z } from 'zod';

export const projectOverviewSchema = z.object({
  projectName: z.string().min(2, 'Project name is required'),
  companyName: z.string().default(''),
  role: z.string().min(2, 'Your role is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().default(''),
  isOngoing: z.boolean().default(false),
  projectType: z.enum([
    'app_design',
    'website',
    'design_system',
    'product_feature',
    'user_research',
    'brand_identity',
    'other',
  ]),
});

export const problemGoalsSchema = z.object({
  problem: z
    .string()
    .min(50, 'Please provide more detail about the problem (at least 50 characters)'),
  businessGoals: z
    .string()
    .min(30, 'Please describe the business goals (at least 30 characters)'),
  targetUsers: z
    .string()
    .min(30, 'Please describe your target users (at least 30 characters)'),
  constraints: z.string().default(''),
});

export const processRoleSchema = z.object({
  roleDetails: z
    .string()
    .min(50, 'Please provide more detail about your role (at least 50 characters)'),
  methods: z
    .array(z.string())
    .min(1, 'Select at least one method you used'),
  collaboration: z
    .string()
    .min(30, 'Please describe how you collaborated (at least 30 characters)'),
  challenges: z
    .string()
    .min(30, 'Please describe the challenges you faced (at least 30 characters)'),
});

export const resultsImpactSchema = z.object({
  outcome: z
    .string()
    .min(50, 'Please describe the outcome in detail (at least 50 characters)'),
  metrics: z.string().default(''),
  learnings: z
    .string()
    .min(30, 'Please share what you learned (at least 30 characters)'),
  improvements: z.string().default(''),
});

export type ProjectOverviewFormData = z.infer<typeof projectOverviewSchema>;
export type ProblemGoalsFormData = z.infer<typeof problemGoalsSchema>;
export type ProcessRoleFormData = z.infer<typeof processRoleSchema>;
export type ResultsImpactFormData = z.infer<typeof resultsImpactSchema>;
