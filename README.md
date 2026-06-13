<div align="center">

# ⚠️ DAM Risk Assessment
### Trust & Safety · Verdict-First Intelligence

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)
[![Status](https://img.shields.io/badge/Status-Production--Ready-brightgreen?style=for-the-badge)]()
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel&logoColor=white)](https://risk-assessment-three.vercel.app/)

<br/>

> **A production-quality, verdict-first risk assessment UI** built for the Full-Stack Product Engineering Internship screening task. Analyzes suspicious messages and returns a structured trust-and-safety result card — instantly.

<br/>

[🚀 Live Demo](https://risk-assessment-three.vercel.app/) · [🛠 Tech Stack](#-tech-stack) · [📁 Folder Structure](#-folder-structure) · [⚡ Quick Start](#-quick-start) · [🎨 Design Decisions](#-design-decisions)

<br/>

### 🌐 [→ View Live Demo](https://risk-assessment-three.vercel.app/)

> Deployed on Vercel · No login required · Instant access

---

</div>

## 🌊 Live Flow

```
🏠 Landing Page
      │
      ▼
  [ Run Risk Analysis ]
      │
      ▼
⏳ 2s Skeleton Loader  ←── mirrors the result layout to prevent shift
      │
      ▼
📋 Result Card
  ├── 🔴 Verdict Badge  (HIGH / MEDIUM / LOW)
  ├── ⚠️  Risk Indicators  (3 pattern warnings)
  ├── ✅  Recommended Actions
  └── 🔍  Evidence Accordion  (collapsed by default)
```

---

## 🛠 Tech Stack

| Layer | Tool | Why |
|---|---|---|
| 🏗 Framework | **Next.js 15 (App Router)** | File-based routing, RSC, production-grade |
| 🔷 Language | **TypeScript 5** | End-to-end type safety across all components |
| 🎨 Styling | **Tailwind CSS v4** | Utility-first, zero dead CSS, rapid iteration |
| 🖼 Icons | **Lucide React** | Clean, accessible, tree-shakeable icon set |
| 🔤 Typography | **Inter (Google Fonts)** | Professional, legible at every breakpoint |

---

## 📁 Folder Structure

```
risk-assessment/
│
├── 📂 app/
│   ├── layout.tsx              # Root layout · metadata · Inter font
│   ├── page.tsx                # State machine: landing → loading → result
│   └── globals.css             # Design tokens · base styles
│
├── 📂 components/
│   ├── ClaimSummary.tsx        # Original claim recap card
│   ├── VerdictCard.tsx         # Primary verdict badge (HIGH/MEDIUM/LOW)
│   ├── RiskIndicators.tsx      # 3 warning signs with icons + descriptions
│   ├── RecommendedActions.tsx  # Checklist of next steps
│   ├── EvidenceAccordion.tsx   # Collapsible supporting evidence
│   ├── LoadingState.tsx        # Skeleton loader matching result layout
│   ├── ClientWrapper.tsx       # Client/server boundary wrapper
│   └── HomeClient.tsx          # Client-side state logic
│
├── 📂 data/
│   └── mockAssessment.ts       # Strongly typed mock data
│
├── 📂 lib/
│   └── analyzer.ts             # Pattern analysis logic
│
└── 📂 types/
    └── assessment.ts           # TypeScript interfaces & enums
```

---

## ⚡ Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/AdityaYad12047/Risk-Assessment-.git
cd Risk-Assessment-

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — no environment variables required.

---

## 🎨 Design Decisions

<details>
<summary><b>1. 🔴 Verdict-First Hierarchy</b></summary>
<br/>

The verdict (`⚠ High Risk`) is the **first element rendered** and visually the most prominent. This follows DAM product direction: a user should understand *what was found* before they read *why*.

No burying the lede. No information archaeology.

</details>

<details>
<summary><b>2. 🗂 Evidence as a Secondary Layer</b></summary>
<br/>

The evidence section is **collapsed by default** inside an accessible accordion. It is available for users who want deeper context, but it does not compete visually with the verdict or risk indicators.

This prevents cognitive overload on first render.

</details>

<details>
<summary><b>3. 📱 Mobile-First Layout</b></summary>
<br/>

The entire layout is constrained to `max-w-xl` and built for a **single-column, card-stacked mobile experience**:
- Touch targets are `min-height: 44px`
- Spacing is generous
- Text is legible at small sizes

</details>

<details>
<summary><b>4. 🔄 State Machine Approach</b></summary>
<br/>

The app uses a simple `"landing" | "loading" | "result"` state enum in a single `useState` hook.

> No routing · No context · No Redux

Because the task doesn't require it. Simplicity is a feature.

</details>

<details>
<summary><b>5. 💀 Skeleton Loaders Match the Result Layout</b></summary>
<br/>

The loading skeleton **mirrors the structure** of the result card (claim → verdict → indicators → actions). This prevents layout shift and creates a realistic "analysis in progress" feel that signals reliability.

</details>

---

## 📋 Assumptions

- **Mock data only** — all claim content and results are hardcoded in `data/mockAssessment.ts`. No API calls.
- **No persistence** — refreshing the page returns to the landing state.
- **No authentication** — read-only, stateless UI.
- **Single assessment** — the task specifies one claim to analyze.
- **No external services** — no analytics, logging, or third-party integrations.

---

## ⚖️ Tradeoffs

| Decision | Tradeoff |
|---|---|
| Single page, no routing | Simplicity over navigation depth. One assessment, one page. |
| No shadcn/ui | Tailwind + custom components keep the bundle minimal. Components match shadcn patterns (accessible, composable). |
| 2-second mock delay | Long enough to feel like analysis is happening; short enough not to frustrate. |
| No dark mode | Keeps color semantics (red = danger, green = safe) unambiguous. |
| Verdict rendered first | Evidence is always last — a deliberate product decision, not a technical constraint. |

---

## ♿ Accessibility

- ✅ Semantic HTML (`<header>`, `<main>`, `<section>`, `<ul>`, `<blockquote>`)
- ✅ ARIA labels on all interactive elements and dynamic regions
- ✅ `aria-live="polite"` on loading state and verdict
- ✅ `aria-expanded` on the accordion toggle button
- ✅ Fully keyboard-navigable accordion and buttons
- ✅ WCAG AA compliant color contrast ratios
- ✅ Screen reader text for loading state via `.sr-only`

---

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Option A: CLI
npm install -g vercel
vercel deploy

# Option B: Import repo at vercel.com/new — auto-detects Next.js
```

No environment variables required. Zero config.

---

## 📊 Evaluation Alignment

| Criterion | Implementation |
|---|---|
| **Code quality** | Typed interfaces · named components · no prop drilling · clean data/UI separation |
| **Product judgment** | Verdict first · evidence secondary · recommendations clear and actionable |
| **Mobile execution** | `max-w-xl` · single column · generous touch targets · readable at `sm` breakpoint |
| **Production discipline** | No hardcoded secrets · no external calls · no overbuilding |
| **Communication** | This README explains approach, assumptions, and tradeoffs explicitly |

---

<div align="center">

Built with ❤️ by [Aditya Yadav](https://github.com/AdityaYad12047)

</div>
