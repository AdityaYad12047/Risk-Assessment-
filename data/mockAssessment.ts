import { AssessmentResult, ClaimInfo } from "@/types/assessment";

export const mockClaim: ClaimInfo = {
  text: "Congratulations! You have won ₹50,000 in a lucky draw. Click the link below to claim your prize immediately.",
  source: "Unknown WhatsApp Number",
  received: "Today",
};

export const mockAssessment: AssessmentResult = {
  verdict: "HIGH",
  confidenceScore: 87,
  summary:
    "This message shows several indicators commonly associated with scams.",
  indicators: [
    {
      title: "Creates urgency to force immediate action",
      description:
        "Phrases like 'claim your prize immediately' are a classic pressure tactic designed to prevent you from thinking critically or verifying the claim.",
      severity: "HIGH",
      matchedKeywords: ["immediately", "claim now"],
    },
    {
      title: "Requests interaction through an unknown link",
      description:
        "The message asks you to click an unverified link sent by an unknown contact, which is a primary method used to steal personal data or install malware.",
      severity: "HIGH",
      matchedKeywords: ["click the link", "link below"],
    },
    {
      title: "Makes unrealistic financial promises",
      description:
        "Unsolicited prize announcements for contests you never entered are a hallmark of financial fraud. Legitimate organizations do not deliver winnings via WhatsApp.",
      severity: "MEDIUM",
      matchedKeywords: ["you have won", "lucky draw", "prize"],
    },
  ],
  recommendations: [
    { action: "Do not click the link", priority: "critical" },
    { action: "Verify with official channels", priority: "important" },
    { action: "Report and block the sender", priority: "important" },
    { action: "Warn contacts who may receive similar messages", priority: "suggested" },
  ],
  evidence: [
    "Urgency tactics: \"immediately\", \"claim now\" — designed to bypass critical thinking.",
    "Unverified link click request detected — phishing vector.",
    "Prize/reward framing: \"you have won\", \"lucky draw\" — unsolicited financial promises.",
  ],
  highlightedKeywords: ["immediately", "won", "lucky draw", "click the link", "prize"],
  totalScore: 73,
  analysisId: "DAM-2024-8F3A",
  analyzedAt: new Date().toISOString(),
};
