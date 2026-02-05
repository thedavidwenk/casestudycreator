// Project Input Types (Wizard Steps)

export interface ProjectOverview {
  projectName: string;
  companyName: string;
  role: string;
  startDate: string;
  endDate: string;
  isOngoing: boolean;
  projectType: ProjectType;
}

export type ProjectType =
  | 'app_design'
  | 'website'
  | 'design_system'
  | 'product_feature'
  | 'user_research'
  | 'brand_identity'
  | 'other';

export const PROJECT_TYPES: { value: ProjectType; label: string }[] = [
  { value: 'app_design', label: 'App Design' },
  { value: 'website', label: 'Website' },
  { value: 'design_system', label: 'Design System' },
  { value: 'product_feature', label: 'Product Feature' },
  { value: 'user_research', label: 'User Research' },
  { value: 'brand_identity', label: 'Brand Identity' },
  { value: 'other', label: 'Other' },
];

export interface ProblemGoals {
  problem: string;
  businessGoals: string;
  targetUsers: string;
  constraints: string;
}

export interface ProcessRole {
  roleDetails: string;
  methods: DesignMethod[];
  collaboration: string;
  challenges: string;
}

export type DesignMethod =
  | 'user_research'
  | 'competitive_analysis'
  | 'user_interviews'
  | 'surveys'
  | 'personas'
  | 'journey_mapping'
  | 'wireframing'
  | 'prototyping'
  | 'usability_testing'
  | 'a_b_testing'
  | 'design_system'
  | 'other';

export const DESIGN_METHODS: { value: DesignMethod; label: string }[] = [
  { value: 'user_research', label: 'User Research' },
  { value: 'competitive_analysis', label: 'Competitive Analysis' },
  { value: 'user_interviews', label: 'User Interviews' },
  { value: 'surveys', label: 'Surveys' },
  { value: 'personas', label: 'Personas' },
  { value: 'journey_mapping', label: 'Journey Mapping' },
  { value: 'wireframing', label: 'Wireframing' },
  { value: 'prototyping', label: 'Prototyping' },
  { value: 'usability_testing', label: 'Usability Testing' },
  { value: 'a_b_testing', label: 'A/B Testing' },
  { value: 'design_system', label: 'Design System Work' },
  { value: 'other', label: 'Other' },
];

export interface ResultsImpact {
  outcome: string;
  metrics: string;
  learnings: string;
  improvements: string;
}

// Combined Input
export interface ProjectInput {
  overview: ProjectOverview;
  problemGoals: ProblemGoals;
  processRole: ProcessRole;
  resultsImpact: ResultsImpact;
}

// Research Output
export interface ResearchOutput {
  executiveSummary: string;
  keyInsights: string[];
  storyArcSuggestions: string[];
  highlightOpportunities: string[];
  questionsToConsider: string[];
  generatedAt: string;
}

// Chat Message
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

// Uploaded image
export interface CaseStudyImage {
  id: string;
  data: string;
  mediaType: string;
  name: string;
  caption?: string;
}

// Case Study Content (for Phase 3)
export interface CaseStudySection {
  id: string;
  type: SectionType;
  title: string;
  content: string;
  isEdited: boolean;
  generatedAt?: string;
}

export type SectionType =
  | 'overview'
  | 'challenge'
  | 'approach'
  | 'key_decisions'
  | 'solution'
  | 'results'
  | 'reflection';

export interface CaseStudyContent {
  metadata: {
    title: string;
    company?: string;
    role: string;
    timeline: {
      start: string;
      end?: string;
      isOngoing: boolean;
    };
  };
  sections: CaseStudySection[];
  images?: CaseStudyImage[];
  generatedAt: string;
}

// Full Case Study (stored)
export interface CaseStudy {
  id: string;
  title: string;
  slug: string;
  status: 'draft' | 'in_progress' | 'published';
  input: ProjectInput | null;
  research: ResearchOutput | null;
  chatHistory: ChatMessage[];
  content: CaseStudyContent | null;
  createdAt: string;
  updatedAt: string;
}
