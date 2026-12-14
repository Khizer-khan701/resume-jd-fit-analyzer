export type MatchVerdict = "Yes" | "No" | string;

export interface AgentResponse {
  matched: MatchVerdict;
  gaps: string | string[];
  improvements?: string | string[];
  improvemets?: string | string[];
}

export interface NormalizedAnalysis {
  matched: boolean;
  verdictLabel: string;
  gapsList: string[];
  improvementsList: string[];
}