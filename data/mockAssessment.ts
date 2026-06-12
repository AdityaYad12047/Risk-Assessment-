import { AssessmentResult, ClaimInfo } from "@/types/assessment";

export const mockClaim: ClaimInfo = {
  text: "Congratulations! You have won ₹50,000 in a lucky draw. Click the link below to claim your prize immediately.",
  source: "Unknown WhatsApp Number",
  received: "Today",
};

export const mockAssessment: AssessmentResult = {
  verdict: "HIGH",
  summary:
    "This message shows several indicators commonly associated with scams.",
  indicators: [
    {
      title: "Creates urgency to force immediate action",
      description:
        "Phrases like 'claim your prize immediately' are a classic pressure tactic designed to prevent you from thinking critically or verifying the claim.",
    },
    {
      title: "Requests interaction through an unknown link",
      description:
        "The message asks you to click an unverified link sent by an unknown contact, which is a primary method used to steal personal data or install malware.",
    },
    {
      title: "Makes unrealistic financial promises",
      description:
        "Unsolicited prize announcements for contests you never entered are a hallmark of financial fraud. Legitimate organizations do not deliver winnings via WhatsApp.",
    },
  ],
  recommendations: [
    "Do not click the link",
    "Verify with official channels",
    "Report and block the sender",
  ],
  evidence: [
    "Suspicious language patterns detected — use of 'Congratulations', 'immediately', and unsolicited prize framing are high-frequency scam markers.",
    "Unknown sender reputation — the number has no prior identity verification and is not associated with any registered organization.",
    "Prize claim lacks verification details — no contest name, registration number, or official authority reference is provided.",
  ],
};
