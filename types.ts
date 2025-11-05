// FIX: Removed the self-referencing import which was causing declaration conflicts.

// FIX: Define and export all necessary types for the application.

export enum ContentPillar {
  ENTERTAINMENT = 'Entertainment',
  MINDSET = 'Mindset Booster',
  INTERACTIVE = 'Interactive',
  EDUCATIONAL = 'Educational',
  PROMOTIONAL = 'Promotional',
}

export interface Persona {
  id: string;
  name: string;
  description: string;
  avatar: string;
}

export interface CustomAudience {
  id: string;
  name: string;
  description: string;
}

export interface CustomPillar {
  id: string;
  name: string;
  description: string;
}

export interface ContentIdea {
  title: string;
  description: string;
  pillar: string; // From API, can be broader than ContentPillar enum
  // Properties added in frontend state
  isSelected?: boolean;
  rating?: number;
}

export enum ContentStatus {
  DRAFT = 'Draft',
  SCHEDULED = 'Scheduled',
  PUBLISHED = 'Published',
}

// Simplified platform options for content generation
export type Platform = 
  | 'YouTube' 
  | 'Email' 
  | 'X_Threads_Short'  // X & Threads (Short/quote Post)
  | 'X_Threads_Thread'  // X & Threads (Thread Post)
  | 'Short_Video'       // Short Video (TikTok, IG)
  | 'Community'         // Community/Tribe
  | 'LinkedIn'
  | 'TTS_Script'        // TTS Script (Text-to-Speech optimized)
  | 'Generic';

interface Performance {
  impressions: number;
  engagementRate: number;
  clicks: number;
}

export interface ContentVersion {
  text: string;
  timestamp: string;
}

export interface ContentPiece {
  id: string;
  idea: ContentIdea;
  expandedContent: string;
  expandedVariations?: string[]; // For X_Threads_Short: 3 variations
  selectedVariationIndex?: number; // Which variation is selected (0-2)
  rewrittenContent?: string;
  personaId?: string;
  image?: string;
  status: ContentStatus;
  platform: Platform;
  publishedDate: string;
  performance: Performance;
  versions: ContentVersion[];
}

// AI Brain Feature Types
export interface DataSource {
  id: string;
  name: string;
  type: 'text' | 'document' | 'spreadsheet';
  content: string;
  tags: string[];
  uploadedAt: string;
  source: string; // e.g., 'file upload', 'web scrape'
  status: 'active' | 'inactive';
}

export interface TrainingVersion {
  id: string;
  versionNumber: string;
  dataSources: string[]; // array of DataSource ids
  trainingDate: string;
  notes: string;
  performanceMetrics: {
    accuracy: number;
    diversity: number;
    novelty: number;
  };
  isActive: boolean;
}

export interface TrainingConfiguration {
  learningRate: number;
  trainingDataWeight: number;
  focusAreas: string[];
  excludedContexts: string[];
}

export interface ModelPerformanceMetrics {
  accuracy: number;
  diversity: number;
  // FIX: Added 'novelty' to align with TrainingVersion performance metrics and resolve type errors in AI Brain components.
  novelty: number;
  responseQuality: number;
  trainingCoverage: number;
  lastTrainedAt: string;
}

export interface PlotPoint {
    id: string;
    title: string;
    description: string;
}

export interface StoryConfiguration {
    coreNarrative: string;
    characterTraits: string[];
    plotPoints: PlotPoint[];
    communicationStyle: 'Storyteller' | 'Direct & Factual' | 'Poetic' | 'Socratic';
}