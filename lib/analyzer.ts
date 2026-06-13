/**
 * DAM Scam Detection Engine — Production Grade
 *
 * Architecture:
 *  1. Run each RuleDefinition's patterns against the message text
 *  2. Collect matched keywords per rule for UI display + highlighting
 *  3. Apply structural bonus scoring (CAPS, exclamation, money amounts)
 *  4. Apply legitimacy signal reductions (legit OTP, order refs, etc.)
 *  5. Map final score → verdict + confidence percentage
 *  6. Build context-specific recommendations and evidence strings
 */

import { AssessmentResult, RiskIndicator } from "@/types/assessment";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface RuleDefinition {
  id: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  baseScore: number;
  /** All patterns are tested; unique matched strings are collected. */
  patterns: RegExp[];
  indicator: string;
  indicatorDesc: string;
  evidencePrefix: string; // prepended to "• keyword1, keyword2 …"
}

interface LegitimacySignal {
  pattern: RegExp;
  reduction: number;
  label: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Rule table  (10 categories, each with exhaustive patterns)
// ─────────────────────────────────────────────────────────────────────────────

const RULES: RuleDefinition[] = [
  // ── 1. URGENCY / PRESSURE TACTICS ───────────────────────────────────────
  {
    id: "urgency",
    severity: "HIGH",
    baseScore: 25,
    patterns: [
      /\b(immediately|right\s*now|act\s*now|hurry\s*up?|today\s*only|last\s*chance|final\s*(notice|warning|call|reminder)|expires?\s*(today|tonight|now|soon|in\s*\d+\s*(hr|hour|min|minute|day)s?)|expiring\s*soon|expiry\s*alert|limited[\s-]time(\s*offer)?|don'?t\s*delay|claim\s*now|respond\s*now|reply\s*(now|immediately|asap|today)|deadline\s*(is|on|by)?|within\s*\d+\s*(hours?|minutes?|days?|hrs?|mins?)|before\s*it'?s?\s*too\s*late|before\s*(midnight|tonight|tomorrow)|offer\s*ends\s*(today|tonight|soon)|time[\s-]?sensitive|urgent(ly)?|asap\b|quickly|no\s*time\s*to\s*waste|running\s*out\s*of\s*time|last\s*opportunity|one[\s-]time\s*only|do\s*not\s*ignore|don'?t\s*miss\s*(this|out)|only\s*\d+\s*(spots?|seats?|slots?)\s*(left|remaining)|flash\s*(sale|offer)|must\s*(respond|reply|act)\s*(now|today|immediately)|this\s*(is\s*your\s*)?(final|last)\s*(warning|chance|notice))\b/gi,
    ],
    indicator: "Creates urgency to force immediate action",
    indicatorDesc:
      "Urgency phrases manufacture artificial deadlines to stop you from pausing, verifying, or consulting anyone. Scammers know that panicked people make poor decisions — this is an intentional psychological exploit.",
    evidencePrefix: "Urgency tactics",
  },

  // ── 2. PRIZE / LOTTERY / REWARD ─────────────────────────────────────────
  {
    id: "prize",
    severity: "HIGH",
    baseScore: 26,
    patterns: [
      /\b(you('?ve|\s+have)\s+won\b|you\s+are\s+(the\s+)?(a\s+)?winner|selected\s+(as\s+)?(a\s+)?winner|(lucky\s+)?winner\s*(announcement|declaration)?|prize\b|lottery\b|lucky\s*draw|jackpot|won\s+(a\s+)?(prize|reward|car|bike|iphone|laptop|cash|₹|\$|rs\.?)\b|cash\s*prize|gift\s*(card|voucher|hamper)|congratulations?\s*(you|dear|sir|ma'?am|friend)|mega\s*(prize|bumper)|bumper\s*prize|scratch\s*(and\s*)?win|spin\s*(and\s*)?win|you\s*have\s*been\s*selected|specially\s*selected|exclusively\s*selected|mystery\s*(gift|prize|box)|free\s*(iphone|laptop|car|cash|prize|trip|holiday)|claim\s*your\s*(prize|reward|gift|cash)|award(ed)?\s*(you|to\s*you)|you\s*are\s*eligible\s*for|eligible\s*winner)\b/gi,
    ],
    indicator: "Makes unrealistic financial promises",
    indicatorDesc:
      "You cannot win a competition you never entered. Unsolicited prize announcements via WhatsApp, SMS, or cold calls are fabricated to create excitement and lower your guard. Legitimate organizations never announce winnings through messaging apps.",
    evidencePrefix: "Prize/reward framing",
  },

  // ── 3. SUSPICIOUS LINKS ──────────────────────────────────────────────────
  {
    id: "link",
    severity: "HIGH",
    baseScore: 20,
    patterns: [
      /\b(click|tap|follow|visit|open|go\s*to|access|check\s*out|view|see)\b.{0,50}(link|url|here|below|button|website|portal|page|site)\b/gi,
      /https?:\/\/(?!(?:www\.)?(?:google|amazon|flipkart|facebook|instagram|twitter|linkedin|youtube|microsoft|apple|paytm|phonepe|sbi|hdfc|icici|axis|kotak|npci|upi\.gov|incometax\.gov|mca\.gov|irctc\.co)\.(?:com|co\.in|in|gov\.in))[^\s]{5,}/gi,
      /\b(bit\.ly|tinyurl\.com|goo\.gl|t\.co|rb\.gy|cutt\.ly|ow\.ly|tiny\.cc|short\.io|is\.gd|buff\.ly|clck\.ru|tr\.im|v\.gd|shrink\.me|bl\.ink|rebrand\.ly|qr\.io|shorturl\.at|urlzs\.com|s\.id|ouo\.io|adf\.ly|bc\.vc|sh\.st)\b/gi,
      /\bclick\s*here\b/gi,
    ],
    indicator: "Requests interaction through an unverified link",
    indicatorDesc:
      "Unknown links are the #1 vector for phishing and malware. Shortened URLs deliberately hide their true destination. Never tap links from strangers — even if the message appears to come from a known brand.",
    evidencePrefix: "Unverified link",
  },

  // ── 4. CREDENTIAL / PERSONAL INFO REQUEST ───────────────────────────────
  {
    id: "credentials",
    severity: "HIGH",
    baseScore: 42,
    patterns: [
      /\b(share\s*(your\s*)?(otp|pin|password|code|card\s*details?|account\s*details?)|send\s*(your\s*)?(otp|pin|code|password)|give\s*(your\s*)?(otp|pin|password|code)|tell\s*(us\s*)?(your\s*)?(otp|pin|code)|our\s*(agent|executive|team|representative|officer)\s*(will\s*)?(ask|collect|take|verify|call)\s*(you\s*for)?|provide\s*your\s*(bank|otp|pin|password|card|account|aadhaar|aadhar|pan)|verify\s*by\s*sharing|confirm\s*your\s*(otp|pin|password|card\s*details?)|enter\s*your\s*(otp|pin|password)\s*(on\s*our|to\s*our|with\s*our)|mpin\b|atm\s*pin\b|debit\s*card\s*(number|details?)|credit\s*card\s*(number|details?)|card\s*number\b|cvv\b|full\s*card\s*details?|aadhaar\s*(number|card)\b|aadhar\s*(number|card)\b|pan\s*(card\s*)?number\b|passport\s*number\b|bank\s*account\s*number\b|account\s*number\b|ifsc\s*code\b|your\s*bank\s*details?|financial\s*details?|personal\s*details?\s*(required|needed|mandatory))\b/gi,
    ],
    indicator: "Requests sensitive personal or financial credentials",
    indicatorDesc:
      "No bank, government body, or legitimate company will ever request your OTP, PIN, password, card number, CVV, Aadhaar, or PAN via WhatsApp or phone. This is always fraud — even if the caller or message claims to be from your bank.",
    evidencePrefix: "Credential/sensitive data request",
  },

  // ── 5. THREATS & FEAR TACTICS ────────────────────────────────────────────
  {
    id: "threat",
    severity: "HIGH",
    baseScore: 30,
    patterns: [
      /\b(account\s*(will\s*be|has\s*been|is\s*(being)?)\s*(suspended?|blocked?|frozen|terminated?|closed?|deactivated?|restricted?|disabled?)|legal\s*(action|notice|proceedings?|suit)|arrest(ed)?|fir\s*(will\s*be\s*)?(filed|lodged|registered)\b|court\s*(notice|order|summons?|hearing)|police\s*(complaint|action|case|report)|cyber\s*(police|crime|cell)|enforcement\s*directorate|penalty\s*(of\s*(₹|\$|rs\.?)?\s*[\d,]+)?|heavy\s*fine\b|blocked\s*(account|number|sim)|frozen\s*(account|funds?|wallet)|summons?\b|warrant\s*(issued|for\s*your\s*arrest)?|criminal\s*(action|charges?|case|proceedings?)|you\s*will\s*be\s*arrested|your\s*(loan|emi|payment)\s*(is\s*)?(overdue|defaulted|pending\s*for\s*\d+\s*days?))\b/gi,
    ],
    indicator: "Uses threats and fear to coerce action",
    indicatorDesc:
      "Threatening arrest, account suspension, court orders, or penalties is a calculated intimidation tactic. Panic short-circuits rational thinking. Legitimate institutions — banks, courts, government bodies — send formal notices by registered post, never WhatsApp.",
    evidencePrefix: "Fear/threat tactic",
  },

  // ── 6. KYC / ACCOUNT VERIFICATION FRAUD ─────────────────────────────────
  {
    id: "kyc",
    severity: "HIGH",
    baseScore: 30,
    patterns: [
      /\b(kyc\s*(update|verification|expired?|incomplete|pending|required|process|complete|immediately)|update\s*(your\s*)?kyc|complete\s*(your\s*)?kyc|kyc\s*not\s*(done|updated?|complete|verified?)|e[\s-]?kyc|re[\s-]?kyc|video\s*kyc|your\s*(account|upi|wallet|number|sim)\s*(will\s*be\s*)?(blocked?|suspended?|deactivated?|closed?|stopped?)\s*(if\s*(you\s*)?don'?t\s*(update|complete|verify|do\s*kyc|submit))?|kyc\s*(link|portal|process)\s*(sent|below|here)|verify\s*(your\s*)?(account|mobile\s*number|identity|sim|sim\s*card)|sim\s*upgrade|re[\s-]?verification\s*required|account\s*verification\s*(required|pending|link)|link\s*(your\s*)?(aadhaar|pan|mobile|number)|update\s*(your\s*)?(bank|account|upi|mobile)\s*(details?|information|number))\b/gi,
    ],
    indicator: "Fake KYC or account verification request",
    indicatorDesc:
      "Fraudulent KYC update messages are among the most common scams in India. Banks, NPCI, and UPI apps only initiate KYC updates through their official apps and verified SMS/email channels — never through WhatsApp messages with links.",
    evidencePrefix: "KYC fraud pattern",
  },

  // ── 7. ADVANCE FEE / MONEY TRANSFER ─────────────────────────────────────
  {
    id: "advance_fee",
    severity: "HIGH",
    baseScore: 32,
    patterns: [
      /\b(processing\s*fee|registration\s*fee|activation\s*fee|release\s*fee|customs?\s*(fee|duty|charge|clearance)|tax\s*(fee|payment)|delivery\s*(charge|fee)|small\s*(fee|amount|charge)|nominal\s*(fee|charge|amount)|refundable\s*(deposit|fee)|security\s*deposit\b|advance\s*(fee|payment|amount)|send\s*(₹|\$|rs\.?)\s*[\d,]+|transfer\s*(₹|\$|rs\.?)\s*[\d,]+|pay\s*(₹|\$|rs\.?)\s*[\d,]+(\s*to\s*(receive|claim|get|unlock|release|withdraw))?|payment\s*of\s*(₹|\$|rs\.?)\s*[\d,]+\s*(required|needed|mandatory)|wire\s*transfer\b|money\s*order\b|western\s*union\b|pay\s*via\s*(upi|neft|imps|rtgs|paytm|googlepay|phonepe|bhim)|send\s*to\s*(upi|account|number)\s*[:\-]|gift\s*card\s*(payment|code|number)|amazon\s*gift\s*card|google\s*play\s*(card|code)|itunes\s*(card|code))\b/gi,
    ],
    indicator: "Demands upfront payment to release prize or service",
    indicatorDesc:
      "The advance-fee scam is one of the oldest frauds: pay a small 'processing fee' to claim a large prize — then the scammer disappears. You will never recover the payment. Legitimate prizes, refunds, and benefits never require upfront payment from the recipient.",
    evidencePrefix: "Advance-fee / payment demand",
  },

  // ── 8. AUTHORITY / BRAND IMPERSONATION ──────────────────────────────────
  {
    id: "impersonation",
    severity: "MEDIUM",
    baseScore: 18,
    patterns: [
      /\b(rbi\b|reserve\s*bank(\s*of\s*india)?|income\s*tax(\s*department|\s*officer|\s*notice)?|it\s*department\b|government(\s*of\s*india)?|ministry\s*of\s*\w+|cbi\b|enforcement\s*directorate|e\.?d\.\b|sebi\b|irdai\b|trai\b|nafed\b|epfo\b|esi\b|irctc\b|pm\s*(cares?|office)|prime\s*minister('?s?\s*office)?|amazon(\s*(india|team|support|helpline|officer))?|flipkart(\s*(team|support|helpline|officer))?|paytm(\s*(team|bank|support|officer))?|google(\s*(pay|team|support))?|microsoft(\s*(team|support|security))?|apple(\s*(team|support|icloud|security))?|sbi\b|state\s*bank(\s*of\s*india)?|hdfc\s*bank|icici\s*bank|axis\s*bank|kotak(\s*mahindra)?(\s*bank)?|yes\s*bank|pnb\b|punjab\s*national\s*bank|bank\s*of\s*india|canara\s*bank|union\s*bank|indusind\s*bank|federal\s*bank|lic\b|lic\s*of\s*india|tata(\s*(group|motors|aig|aia))?|reliance(\s*(industries|jio|life))?|jio\b|airtel\b|vodafone\b|bsnl\b|uber\b|ola\b|swiggy\b|zomato\b|meesho\b|myntra\b|snapdeal\b|nykaa\b|phonepe\b|bhim\b|npci\b|national\s*payments?\s*corporation)\b/gi,
    ],
    indicator: "Impersonates a trusted brand, bank, or government body",
    indicatorDesc:
      "Scammers name-drop banks, government agencies, and tech giants to appear credible. This false authority lowers your guard. Always verify independently through the organization's official app, website, or published helpline — never through the contact given in the message.",
    evidencePrefix: "Brand/authority impersonation",
  },

  // ── 9. JOB / INCOME OPPORTUNITY SCAM ────────────────────────────────────
  {
    id: "job_scam",
    severity: "MEDIUM",
    baseScore: 20,
    patterns: [
      /\b(work\s*from\s*home\b|part[\s-]?time\s*(job|income|work|opportunity|earning)|earn\s*(₹|\$|rs\.?)?\s*\d[\d,]*\s*(per\s*(day|hour|week|month)|daily|weekly|monthly|hr)\b|data\s*entry\s*(job|work)|online\s*(job|work|income|earning)|earn\s*(from\s*home|online|extra|passive|side)\s*(income)?|passive\s*income\s*(opportunity)?|no\s*(experience|investment|qualification)\s*(required|needed|necessary)|freshers?\s*(welcome|can\s*apply|eligible)|be\s*your\s*own\s*boss|make\s*money\s*(from\s*home|online|fast|quick|easy)|liking\s*(posts?|videos?|photos?)\s*(for\s*money|earn)|reselling\s*(business|opportunity)|affiliate\s*(income|marketing\s*opportunity)|₹\s*\d[\d,]+\s*(per\s*day|daily|per\s*hour)\s*(guaranteed|assured|easily|sitting\s*at\s*home)|hiring\s*(now|immediately|urgently)|immediate\s*joining|simple\s*(task|job|work)\s*(earn|income)|paid\s*per\s*(task|click|like|view))\b/gi,
    ],
    indicator: "Promotes a suspicious work-from-home income scheme",
    indicatorDesc:
      "Job and income scams offer unrealistically high earnings for trivial tasks. They typically ask for a 'registration fee' before you can start, then vanish. Legitimate employers never charge candidates, and no job pays thousands per day for liking videos.",
    evidencePrefix: "Job/income scam pattern",
  },

  // ── 10. INVESTMENT / TRADING SCAM ───────────────────────────────────────
  {
    id: "investment",
    severity: "MEDIUM",
    baseScore: 20,
    patterns: [
      /\b(guaranteed\s*(return|profit|income|interest|earning)|double\s*(your\s*)?(money|investment|profit)|triple\s*(your\s*)?money|risk[\s-]?free\s*(investment|return|profit|earning)|high\s*(return|profit|yield)\s*(guarantee|assured|investment)?|fixed\s*(return|profit|interest)\s*(of\s*)?\d+\s*%|\d+\s*%\s*(guaranteed|assured|fixed|monthly|annual|daily)\s*(return|profit|interest|earning)|trading\s*(tips?|signals?|group|channel|profit)|stock\s*(market\s*)?(tips?|alert|insider)|forex\s*(trading|profit|strategy|tips?)|crypto\s*(investment|profit|trading|tips?|channel)|bitcoin\s*(investment|profit|trading)|nifty\s*tips?\b|sensex\s*tips?\b|sebi\s*registered\s*(advisor|analyst)\b|ponzi\b|mlm\b|multi[\s-]?level\s*marketing|pyramid\s*scheme|earn\s*\d+\s*%\s*(per\s*)?(day|week|month)\b|investment\s*(opportunity|scheme|plan)\s*(with\s*)?(guaranteed|assured|fixed|high)\s*(return|profit)|financial\s*freedom\s*in\s*\d+)\b/gi,
    ],
    indicator: "Promotes a fraudulent investment or trading scheme",
    indicatorDesc:
      "Guaranteed returns, risk-free profits, and 'double your money' claims are red flags for Ponzi schemes, fake trading groups, and MLM fraud. SEBI-registered advisors are legally prohibited from guaranteeing returns — any such guarantee is fraudulent.",
    evidencePrefix: "Investment/trading fraud pattern",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Legitimacy signals — reduce score when genuine message characteristics found
// ─────────────────────────────────────────────────────────────────────────────

const LEGIT_SIGNALS: LegitimacySignal[] = [
  {
    pattern: /\b(order\s*(#|no\.?|number|id|ref)\s*[A-Z0-9\-]{4,}|your\s*order\s*(has\s*been|is)\s*(confirmed?|placed?|dispatched?|shipped?|delivered?|out\s*for\s*delivery)|order\s*confirmation|invoice\s*(#|no\.?|number)?|tracking\s*(number|id|code)\s*[:\-]?\s*[A-Z0-9\-]{5,}|shipment\s*(id|number|status))\b/gi,
    reduction: 22,
    label: "Order/shipment reference",
  },
  {
    pattern: /\b(your\s*appointment|appointment\s*(confirmed?|scheduled?|reminder|on|at)|scheduled\s*for\s*\d|meeting\s*(at|on)\s*\d|reminder\s*for\s*your\s*(appointment|booking)|booking\s*(confirmed?|id|reference)\s*[:\-]?\s*[A-Z0-9\-]{3,}|reservation\s*(confirmed?|id|number)|your\s*slot\s*(is\s*)?booked)\b/gi,
    reduction: 20,
    label: "Appointment/booking confirmation",
  },
  {
    pattern: /\b(thank\s*you\s*for\s*(your\s*)?(purchase|order|payment|subscription|using|being\s*a)|your\s*payment\s*(of\s*)?(₹|\$|rs\.?)?\s*[\d,]+\s*(has\s*been\s*)?(received?|confirmed?|successful?|processed?)|payment\s*successful|transaction\s*(id|ref(erence)?|no\.?)\s*[:\-]?\s*[A-Z0-9\-]{5,}|amount\s*(of\s*)?(₹|\$|rs\.?)?\s*[\d,]+\s*(debited?|credited?|transferred?))\b/gi,
    reduction: 22,
    label: "Payment/transaction confirmation with reference",
  },
  {
    pattern: /\b(to\s*unsubscribe\s*reply\s*stop|reply\s*stop\s*to\s*unsubscribe|to\s*opt[\s-]?out|for\s*(queries?|support|help|assistance)\s*(call|contact|email|visit|reach)\s*(us\s*(at|on|via))?|our\s*(helpline|customer\s*care|support\s*team)\s*(number|is|at|:)|toll[\s-]?free\s*(number|:)?\s*1?8[0-9]{2}[\s\-]?[0-9]{3}[\s\-]?[0-9]{4}|contact\s*us\s*(at|on|via)|dial\s*1?8[0-9]{8,})\b/gi,
    reduction: 14,
    label: "Official opt-out or support contact details",
  },
  {
    pattern: /\b(your\s*(otp|one[\s-]?time[\s-]?(password|pin|code)|verification\s*code|login\s*code|security\s*code)\s*(is|:)\s*[0-9]{4,8}|otp\s*(is|:)\s*[0-9]{4,8}|do\s*not\s*share\s*(this\s*)?(otp|code|password)\s*with\s*(anyone|anybody)|valid\s*(for\s*)?\d+\s*(minutes?|mins?|seconds?|secs?))\b/gi,
    reduction: 18,
    label: "Legitimate OTP format (code provided with 'do not share' warning)",
  },
  {
    pattern: /\b(your\s*(salary|stipend|pension)\s*(of\s*)?(₹|\$|rs\.?)?\s*[\d,]+\s*(has\s*been\s*)?(credited?|processed?|transferred?|paid)|emi\s*(of\s*)?(₹|\$|rs\.?)?\s*[\d,]+\s*(due|deducted|paid|successful|debited?)|loan\s*(emi|repayment|disbursed?|amount)\s*(of\s*)?(₹|\$|rs\.?)?\s*[\d,]+|interest\s*of\s*(₹|\$|rs\.?)?\s*[\d,]+\s*credited)\b/gi,
    reduction: 16,
    label: "Payroll/EMI/loan notification with specific reference amounts",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Structural analysis — bonus score for red-flag writing patterns
// ─────────────────────────────────────────────────────────────────────────────

interface StructuralResult {
  bonusScore: number;
  flags: string[];
}

function analyzeStructure(text: string): StructuralResult {
  const flags: string[] = [];
  let bonusScore = 0;

  // Excessive ALL CAPS (>40% of letters are uppercase, text >40 chars)
  const letters = text.replace(/[^a-zA-Z]/g, "");
  if (letters.length > 40) {
    const upperPct = text.replace(/[^A-Z]/g, "").length / letters.length;
    if (upperPct > 0.55) {
      bonusScore += 14;
      flags.push("Excessive ALL CAPS usage — a psychological pressure tactic to simulate alarm");
    } else if (upperPct > 0.38) {
      bonusScore += 7;
      flags.push("High proportion of capital letters — commonly used in scam messages to create urgency");
    }
  }

  // Excessive exclamation marks
  const exclamations = (text.match(/!/g) || []).length;
  if (exclamations >= 4) {
    bonusScore += 10;
    flags.push(`${exclamations} exclamation marks — manufactured excitement designed to overwhelm critical thinking`);
  } else if (exclamations >= 2) {
    bonusScore += 5;
    flags.push(`${exclamations} exclamation marks — elevated emotional tone typical of scam messaging`);
  }

  // Specific large money amounts (₹ / $ / Rs. followed by a number)
  const moneyMatches = text.match(/(?:₹|rs\.?\s*|inr\s*|\$\s*)[\d,]{3,}/gi);
  if (moneyMatches && moneyMatches.length >= 2) {
    bonusScore += 8;
    flags.push(`Multiple monetary amounts mentioned: ${moneyMatches.slice(0, 3).join(", ")} — prize/payment amounts are used as bait`);
  } else if (moneyMatches && moneyMatches.length === 1) {
    bonusScore += 4;
  }

  // Excessive question marks (desperation pattern)
  const questions = (text.match(/\?/g) || []).length;
  if (questions >= 3) {
    bonusScore += 4;
    flags.push(`${questions} question marks — aggressive questioning pattern used in social engineering`);
  }

  // Mixed scripts / unusual characters in suspicious context
  if (/[а-яА-Я]/.test(text)) {
    bonusScore += 6;
    flags.push("Cyrillic characters detected — often used to spoof Latin characters in phishing links");
  }

  return { bonusScore, flags };
}

// ─────────────────────────────────────────────────────────────────────────────
// Keyword extractor — pulls actual matched strings from text for display
// ─────────────────────────────────────────────────────────────────────────────

function extractMatchedKeywords(text: string, patterns: RegExp[]): string[] {
  const found = new Set<string>();
  for (const pattern of patterns) {
    const clone = new RegExp(pattern.source, pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = clone.exec(text)) !== null) {
      const word = match[0].trim().toLowerCase().replace(/\s+/g, " ");
      if (word.length >= 2 && word.length <= 50) found.add(word);
      if (found.size >= 6) break;
    }
  }
  return Array.from(found).slice(0, 6);
}

// ─────────────────────────────────────────────────────────────────────────────
// Confidence mapping — score → percentage (calibrated)
// ─────────────────────────────────────────────────────────────────────────────

function scoreToConfidence(
  score: number,
  verdict: "HIGH" | "MEDIUM" | "LOW"
): number {
  if (verdict === "HIGH") {
    // 45 → 72%, 80 → 91%, 120+ → 97%
    return Math.round(Math.min(97, 72 + ((score - 45) / 90) * 25));
  }
  if (verdict === "MEDIUM") {
    // 22 → 38%, 44 → 65%
    return Math.round(Math.min(65, 38 + ((score - 22) / 22) * 27));
  }
  // LOW: 0 → 12%, 20 → 32%
  return Math.max(8, Math.round(32 - score * 1.0));
}

// ─────────────────────────────────────────────────────────────────────────────
// Context-aware recommendation builder
// ─────────────────────────────────────────────────────────────────────────────

function buildRecommendations(
  verdict: "HIGH" | "MEDIUM" | "LOW",
  matchedIds: string[]
) {
  type Priority = "critical" | "important" | "suggested";
  const recs: { action: string; priority: Priority }[] = [];

  if (verdict === "HIGH") {
    if (matchedIds.includes("link"))
      recs.push({ action: "Do NOT tap or click any links in this message", priority: "critical" });
    if (matchedIds.includes("credentials"))
      recs.push({ action: "Never share OTPs, PINs, passwords, or card details — with anyone", priority: "critical" });
    if (matchedIds.includes("advance_fee"))
      recs.push({ action: "Do not make any payment — no legitimate prize requires upfront fees", priority: "critical" });
    if (matchedIds.includes("kyc"))
      recs.push({ action: "Update KYC only through your bank's official app — never via links", priority: "critical" });
    if (matchedIds.includes("threat"))
      recs.push({ action: "Ignore threats — contact your bank or authority directly to verify", priority: "critical" });

    // Universal HIGH actions
    recs.push({ action: "Block and report the sender immediately", priority: "important" });
    recs.push({ action: "Verify any claims through the official website or helpline only", priority: "important" });
    recs.push({ action: "Report to Cyber Crime: cybercrime.gov.in or call 1930", priority: "suggested" });
  } else if (verdict === "MEDIUM") {
    recs.push({ action: "Verify the sender's identity independently before responding", priority: "important" });
    recs.push({ action: "Do not share any personal or financial information", priority: "important" });
    recs.push({ action: "Contact the mentioned organization through their official helpline", priority: "suggested" });
    if (matchedIds.includes("job_scam") || matchedIds.includes("investment"))
      recs.push({ action: "Legitimate offers do not require registration fees — do not pay", priority: "suggested" });
  } else {
    recs.push({ action: "Even for low-risk messages, verify the sender if you are uncertain", priority: "suggested" });
    recs.push({ action: "Never share OTPs, passwords, or card details with anyone", priority: "suggested" });
  }

  return recs;
}

// ─────────────────────────────────────────────────────────────────────────────
// Summary builder
// ─────────────────────────────────────────────────────────────────────────────

function buildSummary(
  verdict: "HIGH" | "MEDIUM" | "LOW",
  matchedRules: RuleDefinition[],
  legitLabels: string[]
): string {
  if (verdict === "HIGH") {
    const categories = matchedRules.map((r) => r.id);
    if (categories.includes("credentials") && categories.includes("threat"))
      return "This message combines credential theft with threats — a classic bank impersonation scam. Do not respond or click anything.";
    if (categories.includes("prize") && categories.includes("advance_fee"))
      return "This message promises a prize but demands a payment to release it — a textbook advance-fee scam. There is no prize.";
    if (categories.includes("kyc"))
      return "This message is a KYC fraud attempt. Your bank will never ask you to update KYC via a link in a WhatsApp message.";
    return `This message displays ${matchedRules.length} confirmed scam indicator${matchedRules.length !== 1 ? "s" : ""}. Do not click links, share information, or make payments.`;
  }
  if (verdict === "MEDIUM") {
    return "This message shows suspicious patterns that warrant caution. Verify the sender through official channels before taking any action.";
  }
  if (legitLabels.length > 0) {
    return "This message appears to be a legitimate service communication. The language matches standard notification formats.";
  }
  return "No significant scam patterns detected. This message appears low risk, but remain cautious with unsolicited contacts.";
}

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────

export function analyzeMessage(
  text: string,
  source: string
): AssessmentResult {
  if (!text.trim()) return buildEmptyResult();

  // ── Phase 1: Pattern matching ───────────────────────────────────────────
  const matchedRules: RuleDefinition[] = [];
  const indicatorResults: RiskIndicator[] = [];
  let totalScore = 0;

  for (const rule of RULES) {
    const keywords = extractMatchedKeywords(text, rule.patterns);
    if (keywords.length > 0) {
      matchedRules.push(rule);
      totalScore += rule.baseScore;
      indicatorResults.push({
        title: rule.indicator,
        description: rule.indicatorDesc,
        severity: rule.severity,
        matchedKeywords: keywords,
      });
    }
  }

  // ── Phase 2: Structural analysis ───────────────────────────────────────
  const structural = analyzeStructure(text);
  totalScore += structural.bonusScore;

  // ── Phase 3: Legitimacy signals ────────────────────────────────────────
  const legitLabels: string[] = [];
  for (const signal of LEGIT_SIGNALS) {
    const clone = new RegExp(signal.pattern.source, signal.pattern.flags);
    if (clone.test(text)) {
      legitLabels.push(signal.label);
      totalScore = Math.max(0, totalScore - signal.reduction);
    }
  }

  // Cap total score
  totalScore = Math.min(totalScore, 150);

  // ── Phase 4: Verdict + confidence ─────────────────────────────────────
  let verdict: "HIGH" | "MEDIUM" | "LOW";
  if (totalScore >= 44) verdict = "HIGH";
  else if (totalScore >= 20) verdict = "MEDIUM";
  else verdict = "LOW";

  const confidenceScore = scoreToConfidence(totalScore, verdict);

  // ── Phase 5: Build output ──────────────────────────────────────────────
  const summary = buildSummary(verdict, matchedRules, legitLabels);
  const matchedIds = matchedRules.map((r) => r.id);
  const recommendations = buildRecommendations(verdict, matchedIds);

  // Evidence lines
  const evidence: string[] = [];
  for (const ind of indicatorResults) {
    evidence.push(
      `${ind.title}: ${ind.matchedKeywords.map((k) => `"${k}"`).join(", ")}`
    );
  }
  if (structural.flags.length > 0) {
    evidence.push(...structural.flags);
  }
  if (legitLabels.length > 0) {
    evidence.push(
      `Legitimacy signals detected — ${legitLabels.join("; ")}`
    );
  }
  if (evidence.length === 0) {
    evidence.push("No scam keywords, pressure tactics, or suspicious patterns found in the message text.");
    evidence.push("Language is consistent with normal communication. No action required.");
  }

  // All highlighted keywords (flattened, deduplicated)
  const allKeywords = Array.from(
    new Set(indicatorResults.flatMap((i) => i.matchedKeywords))
  );

  // Fallback indicator for LOW verdict
  if (indicatorResults.length === 0) {
    indicatorResults.push({
      title: "No significant risk patterns detected",
      description:
        "The message does not contain urgency tactics, prize claims, credential requests, threats, or suspicious links. It appears to be a routine communication.",
      severity: "LOW",
      matchedKeywords: [],
    });
  }

  return {
    verdict,
    confidenceScore,
    summary,
    indicators: indicatorResults.slice(0, 6),
    recommendations,
    evidence,
    highlightedKeywords: allKeywords,
    totalScore,
    analysisId: `DAM-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    analyzedAt: new Date().toISOString(),
  };
}

function buildEmptyResult(): AssessmentResult {
  return {
    verdict: "LOW",
    confidenceScore: 0,
    summary: "No message was provided for analysis.",
    indicators: [],
    recommendations: [],
    evidence: [],
    highlightedKeywords: [],
    totalScore: 0,
    analysisId: "DAM-EMPTY",
    analyzedAt: new Date().toISOString(),
  };
}
