import { create } from 'zustand';
import { CaseStudyContent } from '@/types/case-study';

export type ProjectStatus = 'pre_definition' | 'detail_planning' | 'finished';

export interface QuickAnswers {
  projectName: string;
  role: string;
  problem: string;
  solution: string;
  outcome: string;
}

export interface SavedCaseStudy {
  id: string;
  title: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  quickAnswers: QuickAnswers | null;
  chatMessages: any[] | null;
  research: any | null;
  content: CaseStudyContent | null;
}

interface SavedCaseStudiesState {
  caseStudies: SavedCaseStudy[];
  currentProjectId: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchCaseStudies: () => Promise<void>;
  createProject: (quickAnswers: QuickAnswers) => Promise<string>;
  updateProjectStatus: (id: string, status: ProjectStatus) => Promise<void>;
  updateProjectContent: (id: string, content: CaseStudyContent) => Promise<void>;
  updateProjectChatAndResearch: (id: string, chatMessages: any[], research: any) => Promise<void>;
  setCurrentProject: (id: string | null) => void;
  deleteCaseStudy: (id: string) => Promise<void>;
  getCaseStudy: (id: string) => SavedCaseStudy | undefined;
  getCurrentProject: () => SavedCaseStudy | undefined;
}

export const useSavedCaseStudiesStore = create<SavedCaseStudiesState>()(
  (set, get) => ({
    caseStudies: [],
    currentProjectId: null,
    isLoading: false,
    error: null,

    fetchCaseStudies: async () => {
      set({ isLoading: true, error: null });
      try {
        const response = await fetch('/api/case-studies');
        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();
        set({ caseStudies: data, isLoading: false });
      } catch (error) {
        set({ error: 'Failed to fetch case studies', isLoading: false });
      }
    },

    createProject: async (quickAnswers) => {
      try {
        const response = await fetch('/api/case-studies', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: quickAnswers.projectName,
            quickAnswers,
            status: 'pre_definition',
          }),
        });

        if (!response.ok) throw new Error('Failed to create');
        const project = await response.json();

        set((state) => ({
          caseStudies: [project, ...state.caseStudies],
          currentProjectId: project.id,
        }));

        return project.id;
      } catch (error) {
        console.error('Failed to create project:', error);
        throw error;
      }
    },

    updateProjectStatus: async (id, status) => {
      try {
        const response = await fetch(`/api/case-studies/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        });

        if (!response.ok) throw new Error('Failed to update');
        const updated = await response.json();

        set((state) => ({
          caseStudies: state.caseStudies.map((cs) =>
            cs.id === id ? updated : cs
          ),
        }));
      } catch (error) {
        console.error('Failed to update project status:', error);
      }
    },

    updateProjectContent: async (id, content) => {
      try {
        const response = await fetch(`/api/case-studies/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content,
            title: content.metadata.title,
            status: 'finished',
          }),
        });

        if (!response.ok) throw new Error('Failed to update');
        const updated = await response.json();

        set((state) => ({
          caseStudies: state.caseStudies.map((cs) =>
            cs.id === id ? updated : cs
          ),
        }));
      } catch (error) {
        console.error('Failed to update project content:', error);
      }
    },

    updateProjectChatAndResearch: async (id, chatMessages, research) => {
      try {
        const response = await fetch(`/api/case-studies/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chatMessages,
            research,
          }),
        });

        if (!response.ok) throw new Error('Failed to update');
        const updated = await response.json();

        set((state) => ({
          caseStudies: state.caseStudies.map((cs) =>
            cs.id === id ? updated : cs
          ),
        }));
      } catch (error) {
        console.error('Failed to update chat and research:', error);
        throw error;
      }
    },

    setCurrentProject: (id) => {
      set({ currentProjectId: id });
    },

    deleteCaseStudy: async (id) => {
      try {
        const response = await fetch(`/api/case-studies/${id}`, {
          method: 'DELETE',
        });

        if (!response.ok) throw new Error('Failed to delete');

        set((state) => ({
          caseStudies: state.caseStudies.filter((cs) => cs.id !== id),
          currentProjectId: state.currentProjectId === id ? null : state.currentProjectId,
        }));
      } catch (error) {
        console.error('Failed to delete case study:', error);
      }
    },

    getCaseStudy: (id) => {
      return get().caseStudies.find((cs) => cs.id === id);
    },

    getCurrentProject: () => {
      const { caseStudies, currentProjectId } = get();
      if (!currentProjectId) return undefined;
      return caseStudies.find((cs) => cs.id === currentProjectId);
    },
  })
);
