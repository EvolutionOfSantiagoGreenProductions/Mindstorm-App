export interface KGNodeCluster {
  id: string;
  category: string;
  nodes: string[];
  relevanceScore: number;
}

export interface EnrichedPromptResult {
  originalPrompt: string;
  enrichedPrompt: string;
  masterPrompt?: string;
  whisperFlowCleanedPrompt?: string;
  summary: string;
  seoKeywords: string[];
  kgNodeClusters: KGNodeCluster[];
  architecturalDirectives: string[];
  densityMultiplier: number;
  latencyMs: number;
  timestamp: number;
}

export type EngineMode = 'enrichment' | 'audit' | 'synthesis' | 'seo_cluster';

export interface EngineConfig {
  voiceEnabled?: boolean;
  autoEnrich?: boolean;
  seoOptimizationLevel?: 'standard' | 'aggressive' | 'maximum';
  targetAudience?: string;
}
