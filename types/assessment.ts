export interface RiskIndicator {
  title: string;
  description: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  matchedKeywords: string[]; // exact phrases that triggered this indicator
}

export interface Recommendation {
  action: string;
  priority: "critical" | "important" | "suggested";
}

export interface AssessmentResult {
  verdict: "LOW" | "MEDIUM" | "HIGH";
  confidenceScore: number;
  summary: string;
  indicators: RiskIndicator[];
  recommendations: Recommendation[];
  evidence: string[];
  analysisId: string;
  analyzedAt: string;
  highlightedKeywords: string[]; // all matched words for text highlighting
  totalScore: number;            // raw score for debugging / display
}

export interface ClaimInfo {
  text: string;
  source: string;
  received: string;
}
