# DAM Risk Assessment — Trust & Safety Result Card

A production-quality **DAM-style verdict-first risk assessment UI** built for the Full-Stack Product Engineering Internship screening task.

## Project Overview

This application simulates a real trust-and-safety product that helps users determine whether a suspicious message is trustworthy. Given a mock WhatsApp claim, it runs a pattern analysis and returns a structured **Result Card** with a clear verdict, risk indicators, recommended actions, and collapsible supporting evidence.

It is not a chatbot, not a dashboard, and not a generic AI demo. It is a focused, mobile-first, verdict-first assessment tool.

---

## Live Flow

```
Landing Page → "Run Risk Analysis" → 2s Loading (skeletons) → Result Card
```

---

## Tech Stack

| Tool | Purpose |
|---|---|
| Next.js 15 (App Router) | Framework with file-based routing |
| TypeScript | Type safety across all components and data |
| Tailwind CSS v4 | Utility-first styling |
| Lucide React | Clean, accessible icon set |
| Inter (Google Fonts) | Professional, readable typeface |

---

## Folder Structure

```
risk-assessment/
├── app/
│   ├── layout.tsx          # Root layout, metadata, font
│   ├── page.tsx            # Main page with landing/loading/result state machine
│   └── globals.css         # Design tokens, base styles
├── components/
│   ├── ClaimSummary.tsx    # Original claim recap card
│   ├── VerdictCard.tsx     # Primary verdict badge (HIGH/MEDIUM/LOW)
│   ├── RiskIndicators.tsx  # 3 warning signs with icons + descriptions
│   ├── RecommendedActions.tsx  # Checklist of next steps
│   ├── EvidenceAccordion.tsx   # Collapsible supporting evidence
│   └── LoadingState.tsx    # Full skeleton loader matching result layout
├── data/
│   └── mockAssessment.ts   # Strongly typed mock data
└── types/
    └── assessment.ts       # TypeScript interfaces
```

---

## Design Decisions

### 1. Verdict-First Hierarchy
The verdict (`⚠ High Risk`) is the first thing rendered in the result state and is visually the most prominent element. This follows the DAM product direction: a user should immediately understand *what was found* before reading *why*.

### 2. Evidence as a Secondary Layer
The evidence section is collapsed by default inside an accessible accordion. It is available for users who want deeper context, but it does not visually compete with the verdict or risk indicators. This prevents information overload on first load.

### 3. Mobile-First Layout
The entire layout is constrained to `max-w-xl` and built for a single-column, card-stacked mobile experience. Touch targets are `min-height: 44px`, spacing is generous, and text is legible at small sizes.

### 4. State Machine Approach
The app uses a simple `"landing" | "loading" | "result"` state enum in a single `useState` hook. No routing, no context, no Redux — because the task does not require it. This keeps the code readable and the logic obvious.

### 5. Skeleton Loaders Match the Result Layout
The loading skeleton mirrors the structure of the result card (claim, verdict, indicators, actions). This prevents layout shift and creates a realistic "analysis in progress" feel.

---

## Assumptions

- **Mock data only.** All claim content and assessment results are hardcoded in `data/mockAssessment.ts`. No API calls are made.
- **No persistence.** Refreshing the page returns to the landing state.
- **No authentication.** This is a read-only, stateless UI.
- **Single assessment example.** The task specifies one claim to analyze.
- **No external services.** No analytics, no logging, no third-party integrations.

---

## Tradeoffs

| Decision | Tradeoff |
|---|---|
| Single page, no routing | Simplicity over navigation depth. One assessment, one page. |
| No shadcn/ui components | Tailwind + custom components keep the bundle minimal and avoid setup friction. Components match shadcn patterns (accessible, composable). |
| 2-second mock delay | Long enough to feel like analysis is happening; short enough not to frustrate users. |
| No dark mode | Keeps the color system predictable and the trust signals (red/green) unambiguous. |
| Verdict-first render order | Evidence is always last — this is a deliberate product decision, not a technical constraint. |

---

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment

This project is ready for Vercel deployment:

```bash
# Using Vercel CLI
vercel deploy

# Or connect the GitHub repo to vercel.com
```

No environment variables are required.

---

## Accessibility

- Semantic HTML (`<header>`, `<main>`, `<section>`, `<ul>`, `<blockquote>`)
- ARIA labels on interactive elements and dynamic regions
- `aria-live="polite"` on the loading state and verdict
- `aria-expanded` on the accordion button
- Keyboard-navigable accordion and buttons
- Sufficient color contrast ratios (WCAG AA)
- Screen reader text for loading state via `.sr-only`

---

## Evaluation Alignment

| Criterion | Implementation |
|---|---|
| Code quality | Typed interfaces, named components, no prop drilling, clean separation of data/UI |
| Product judgment | Verdict first, evidence secondary, recommendations clear and actionable |
| Mobile execution | `max-w-xl`, single column, generous touch targets, readable at `sm` breakpoint |
| Production discipline | No hardcoded secrets, no external calls, no overbuilding |
| Communication | This README explains approach, assumptions, and tradeoffs explicitly |
