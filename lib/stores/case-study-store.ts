import { create } from 'zustand';
import {
  ProjectOverview,
  ProblemGoals,
  ProcessRole,
  ResultsImpact,
  ResearchOutput,
  ChatMessage,
  CaseStudy,
  CaseStudyContent,
} from '@/types/case-study';

interface WizardState {
  // Current wizard state
  currentStep: number;
  caseStudyId: string | null;

  // Step data
  projectOverview: ProjectOverview | null;
  problemGoals: ProblemGoals | null;
  processRole: ProcessRole | null;
  resultsImpact: ResultsImpact | null;

  // Research
  research: ResearchOutput | null;
  isGeneratingResearch: boolean;

  // Case Study Content
  caseStudyContent: CaseStudyContent | null;
  isGeneratingCaseStudy: boolean;

  // Chat
  chatMessages: ChatMessage[];
  isStreaming: boolean;

  // Actions
  setCurrentStep: (step: number) => void;
  setProjectOverview: (data: ProjectOverview) => void;
  setProblemGoals: (data: ProblemGoals) => void;
  setProcessRole: (data: ProcessRole) => void;
  setResultsImpact: (data: ResultsImpact) => void;
  setResearch: (data: ResearchOutput) => void;
  setIsGeneratingResearch: (isGenerating: boolean) => void;
  setCaseStudyContent: (data: CaseStudyContent) => void;
  setIsGeneratingCaseStudy: (isGenerating: boolean) => void;
  addChatMessage: (message: ChatMessage) => void;
  updateLastAssistantMessage: (content: string) => void;
  setIsStreaming: (isStreaming: boolean) => void;
  resetWizard: () => void;

  // Helper to get all input data
  getProjectInput: () => {
    overview: ProjectOverview;
    problemGoals: ProblemGoals;
    processRole: ProcessRole;
    resultsImpact: ResultsImpact;
  } | null;
}

const initialState = {
  currentStep: 1,
  caseStudyId: null,
  projectOverview: null,
  problemGoals: null,
  processRole: null,
  resultsImpact: null,
  research: null,
  isGeneratingResearch: false,
  caseStudyContent: null,
  isGeneratingCaseStudy: false,
  chatMessages: [],
  isStreaming: false,
};

export const useCaseStudyStore = create<WizardState>()(
  (set, get) => ({
    ...initialState,

    setCurrentStep: (step) => set({ currentStep: step }),

    setProjectOverview: (data) => set({ projectOverview: data }),

    setProblemGoals: (data) => set({ problemGoals: data }),

    setProcessRole: (data) => set({ processRole: data }),

    setResultsImpact: (data) => set({ resultsImpact: data }),

    setResearch: (data) => set({ research: data }),

    setIsGeneratingResearch: (isGenerating) =>
      set({ isGeneratingResearch: isGenerating }),

    setCaseStudyContent: (data) => set({ caseStudyContent: data }),

    setIsGeneratingCaseStudy: (isGenerating) =>
      set({ isGeneratingCaseStudy: isGenerating }),

    addChatMessage: (message) =>
      set((state) => ({
        chatMessages: [...state.chatMessages, message],
      })),

    updateLastAssistantMessage: (content) =>
      set((state) => {
        const messages = [...state.chatMessages];
        const lastIndex = messages.length - 1;
        if (lastIndex >= 0 && messages[lastIndex].role === 'assistant') {
          messages[lastIndex] = {
            ...messages[lastIndex],
            content,
          };
        }
        return { chatMessages: messages };
      }),

    setIsStreaming: (isStreaming) => set({ isStreaming }),

    resetWizard: () => set(initialState),

    getProjectInput: () => {
      const state = get();
      if (
        !state.projectOverview ||
        !state.problemGoals ||
        !state.processRole ||
        !state.resultsImpact
      ) {
        return null;
      }
      return {
        overview: state.projectOverview,
        problemGoals: state.problemGoals,
        processRole: state.processRole,
        resultsImpact: state.resultsImpact,
      };
    },
  })
);
