export interface RiskIndicator {
  title: string;
  description: string;
}

export interface AssessmentResult {
  verdict: "LOW" | "MEDIUM" | "HIGH";
  summary: string;
  indicators: RiskIndicator[];
  recommendations: string[];
  evidence: string[];
}

export interface ClaimInfo {
  text: string;
  source: string;
  received: string;
}
