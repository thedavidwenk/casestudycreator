export * from './supabase';

// User types
export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
}

// Case Study types (will be expanded in Phase 2-3)
export interface CaseStudyMetadata {
  title: string;
  company?: string;
  role: string;
  timeline: {
    start: string;
    end?: string;
    isOngoing: boolean;
  };
}

export type CaseStudyStatus = 'draft' | 'published' | 'archived';

export interface CaseStudy {
  id: string;
  user_id: string;
  title: string;
  slug: string;
  status: CaseStudyStatus;
  content: Record<string, unknown>;
  research: Record<string, unknown>;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

// Brand types
export interface BrandSettings {
  id: string;
  user_id: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  settings: BrandDisplaySettings;
  created_at: string;
  updated_at: string;
}

export interface BrandDisplaySettings {
  logo_size: 'small' | 'medium' | 'large';
  show_logo_in_header: boolean;
}

export const DEFAULT_BRAND_COLORS = {
  primary: '#4F46E5',
  secondary: '#64748B',
  accent: '#F59E0B',
} as const;
