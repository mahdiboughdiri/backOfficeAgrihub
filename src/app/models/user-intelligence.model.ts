export interface AiFlag {
  code: string;
  severity: string;
  message: string;
}

export interface AiSuggestion {
  field: string;
  message: string;
  suggestedValue?: string | null;
}

export interface AiReview {
  userId?: number | null;
  reviewType: string;
  readinessScore: number | null;
  riskScore: number | null;
  recommendation: string;
  summary: string;
  flags: AiFlag[];
  suggestions: AiSuggestion[];
  duplicateCandidateCount: number;
  modelName: string;
  reviewedAt: string;
  sourceHash: string;
}
