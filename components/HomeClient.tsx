"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Shield,
  ScanLine,
  CheckCircle,
  Lock,
  Zap,
  Copy,
  RotateCcw,
  ChevronRight,
  AlertTriangle,
  MessageSquare,
  TrendingUp,
  X,
  ChevronDown,
} from "lucide-react";
import ClaimSummary from "@/components/ClaimSummary";
import VerdictCard from "@/components/VerdictCard";
import RiskIndicators from "@/components/RiskIndicators";
import RecommendedActions from "@/components/RecommendedActions";
import EvidenceAccordion from "@/components/EvidenceAccordion";
import LoadingState from "@/components/LoadingState";
import { analyzeMessage } from "@/lib/analyzer";
import { AssessmentResult, ClaimInfo } from "@/types/assessment";

type AppState = "landing" | "loading" | "result";

const SOURCE_OPTIONS = [
  "Unknown WhatsApp Number",
  "Unknown SMS",
  "Unknown Email",
  "Unknown Telegram",
  "Unknown Instagram DM",
];

const DEFAULT_MESSAGE =
  "Congratulations! You have won ₹50,000 in a lucky draw. Click the link below to claim your prize immediately.";

/* ── Toast ── */
function Toast({ show, onHide }: { show: boolean; onHide: () => void }) {
  useEffect(() => {
    if (show) {
      const t = setTimeout(onHide, 2500);
      return () => clearTimeout(t);
    }
  }, [show, onHide]);
  return (
    <div
      aria-live="assertive"
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
        show
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <div className="flex items-center gap-2 bg-slate-900 text-white text-sm font-semibold px-4 py-2.5 rounded-full shadow-xl ring-1 ring-white/10">
        <CheckCircle size={14} className="text-green-400" aria-hidden="true" />
        Report copied to clipboard
      </div>
    </div>
  );
}

/* ── Animated stat counter ── */
function StatCounter({
  value,
  suffix,
  label,
  delay,
}: {
  value: number;
  suffix: string;
  label: string;
  delay: number;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.5 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      let start = 0;
      const step = (value / 1000) * 16;
      const interval = setInterval(() => {
        start += step;
        if (start >= value) { setCount(value); clearInterval(interval); }
        else setCount(Math.floor(start));
      }, 16);
      return () => clearInterval(interval);
    }, delay);
    return () => clearTimeout(timer);
  }, [visible, value, delay]);
  return (
    <div ref={ref} className="flex flex-col items-center gap-1">
      <p className="text-2xl font-black text-white leading-none">
        {count}<span className="text-red-400">{suffix}</span>
      </p>
      <p className="text-[11px] text-slate-400 font-medium text-center">{label}</p>
    </div>
  );
}

/* ── Editable message input card ── */
function MessageInputCard({
  message,
  source,
  onMessageChange,
  onSourceChange,
  onAnalyze,
}: {
  message: string;
  source: string;
  onMessageChange: (v: string) => void;
  onSourceChange: (v: string) => void;
  onAnalyze: () => void;
}) {
  const [sourceOpen, setSourceOpen] = useState(false);
  const MAX = 500;

  const risk = message.length > 20
    ? message.toLowerCase().match(
        /\b(won|prize|claim|immediately|otp|link|click|password|urgent|free money|lucky draw)\b/g
      )?.length ?? 0
    : 0;

  return (
    <div className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden shadow-lg">
      {/* Card header */}
      <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex gap-1" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-400" />
          </div>
          <span className="text-xs font-semibold text-slate-500 ml-1">
            Message to Analyze
          </span>
        </div>
        {/* Live risk hint */}
        {risk >= 2 && (
          <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 animate-fade-in">
            <AlertTriangle size={10} aria-hidden="true" />
            {risk} suspicious {risk === 1 ? "word" : "words"}
          </span>
        )}
        {risk === 1 && (
          <span className="text-[10px] font-semibold text-amber-600 animate-fade-in">
            1 suspicious word
          </span>
        )}
        {risk === 0 && message.length > 20 && (
          <span className="text-[10px] font-semibold text-green-600 animate-fade-in">
            Looks clean
          </span>
        )}
      </div>

      {/* Textarea */}
      <div className="relative">
        <textarea
          id="message-input"
          value={message}
          onChange={(e) => onMessageChange(e.target.value.slice(0, MAX))}
          placeholder="Paste or type a suspicious message here…"
          rows={4}
          maxLength={MAX}
          aria-label="Message to analyze"
          className="w-full px-5 py-4 text-sm text-slate-800 leading-relaxed resize-none focus:outline-none placeholder:text-slate-300 bg-white"
        />
        {/* Clear button */}
        {message.length > 0 && (
          <button
            onClick={() => onMessageChange("")}
            aria-label="Clear message"
            className="absolute top-3 right-3 w-6 h-6 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center transition-colors"
          >
            <X size={12} className="text-slate-500" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Footer: source + char count */}
      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
        {/* Source selector */}
        <div className="relative flex-1">
          <button
            onClick={() => setSourceOpen((p) => !p)}
            aria-haspopup="listbox"
            aria-expanded={sourceOpen}
            className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 rounded"
          >
            <MessageSquare size={12} className="text-slate-400" aria-hidden="true" />
            <span className="truncate max-w-[140px]">{source}</span>
            <ChevronDown size={11} className={`text-slate-400 transition-transform ${sourceOpen ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          {sourceOpen && (
            <div
              role="listbox"
              aria-label="Message source"
              className="absolute bottom-8 left-0 z-20 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden min-w-[200px] animate-fade-slide-up"
            >
              {SOURCE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  role="option"
                  aria-selected={source === opt}
                  onClick={() => { onSourceChange(opt); setSourceOpen(false); }}
                  className={`w-full text-left px-4 py-2.5 text-xs font-medium transition-colors hover:bg-slate-50 ${
                    source === opt ? "text-slate-900 bg-slate-50 font-semibold" : "text-slate-600"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Char count */}
        <span className={`text-[10px] font-mono flex-shrink-0 ${
          message.length > MAX * 0.9 ? "text-red-500" : "text-slate-400"
        }`}>
          {message.length}/{MAX}
        </span>
      </div>
    </div>
  );
}

/* ── Feature card ── */
function FeatureCard({
  icon: Icon,
  title,
  desc,
  accentClass,
}: {
  icon: React.ElementType;
  title: string;
  desc: string;
  accentClass: string;
}) {
  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-4 py-4 flex flex-col gap-2">
      <div className={`w-9 h-9 rounded-xl ${accentClass} flex items-center justify-center`}>
        <Icon size={16} className="text-white" aria-hidden="true" />
      </div>
      <p className="text-sm font-bold text-white">{title}</p>
      <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
    </div>
  );
}

/* ── Main Page ── */
export default function HomeClient() {
  const [appState, setAppState] = useState<AppState>("landing");
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [source, setSource] = useState(SOURCE_OPTIONS[0]);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [resultVisible, setResultVisible] = useState(false);

  const claimInfo: ClaimInfo = { text: message, source, received: "Today" };

  const handleAnalyze = useCallback(() => {
    if (!message.trim()) return;
    setAppState("loading");
    setResultVisible(false);
    setTimeout(() => {
      const computed = analyzeMessage(message, source);
      setResult(computed);
      setAppState("result");
      setTimeout(() => setResultVisible(true), 50);
    }, 2000);
  }, [message, source]);

  const handleCopyReport = async () => {
    if (!result) return;
    const report = `DAM Risk Assessment Report
Analysis ID: ${result.analysisId}
─────────────────────────────
VERDICT: ${result.verdict} RISK (${result.confidenceScore}% confidence)
${result.summary}

MESSAGE ANALYZED:
"${message}"
Source: ${source} · Received: Today

RISK INDICATORS (${result.indicators.length} detected):
${result.indicators.map((ind, n) => `${n + 1}. [${ind.severity}] ${ind.title}`).join("\n")}

RECOMMENDED ACTIONS:
${result.recommendations.map((r) => `• [${r.priority.toUpperCase()}] ${r.action}`).join("\n")}

Generated by DAM Trust & Safety Platform`;
    await navigator.clipboard.writeText(report);
    setShowToast(true);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      {/* ── HEADER ── */}
      <header className={`sticky top-0 z-20 border-b transition-colors duration-300 ${
        appState === "landing" ? "bg-slate-950 border-slate-800" : "bg-white border-slate-200"
      }`}>
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
              appState === "landing" ? "bg-red-600" : "bg-slate-900"
            }`}>
              <Shield size={15} className="text-white" />
            </span>
            <div>
              <p className={`text-sm font-black leading-none tracking-tight ${
                appState === "landing" ? "text-white" : "text-slate-900"
              }`}>DAM</p>
              <p className="text-[10px] text-slate-400 leading-none mt-0.5 font-medium">Trust &amp; Safety</p>
            </div>
          </div>
          {appState === "result" && result && (
            <div className="flex items-center gap-2">
              <button onClick={handleCopyReport} className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300 bg-white rounded-lg px-3 py-1.5 transition-all shadow-sm">
                <Copy size={12} aria-hidden="true" />Copy Report
              </button>
              <button onClick={() => setAppState("landing")} className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 px-2 py-1.5 rounded-lg transition-colors">
                <RotateCcw size={12} aria-hidden="true" />New
              </button>
            </div>
          )}
          {appState === "landing" && (
            <div className="flex items-center gap-2">
              <span className="animate-dot-blink w-1.5 h-1.5 rounded-full bg-green-400" aria-hidden="true" />
              <span className="text-[10px] font-semibold text-slate-400">System operational</span>
            </div>
          )}
        </div>
      </header>

      {/* ── LANDING ── */}
      {appState === "landing" && (
        <>
          {/* Dark hero */}
          <section className="relative bg-slate-950 overflow-hidden" aria-labelledby="hero-heading">
            <div className="absolute inset-0 dot-grid" aria-hidden="true" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-red-600/20 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />
            <div className="relative max-w-2xl mx-auto px-4 pt-12 pb-10">
              {/* Badge */}
              <div className="flex justify-center mb-5 animate-fade-slide-up">
                <span className="flex items-center gap-2 bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 px-3 py-1.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-dot-blink" aria-hidden="true" />
                  AI-powered scam detection
                  <span className="bg-red-600/30 text-red-400 text-[10px] font-bold px-1.5 py-0.5 rounded-full">BETA</span>
                </span>
              </div>
              {/* Headline */}
              <div className="text-center mb-4">
                <h1 id="hero-heading" className="text-4xl sm:text-5xl font-black text-white leading-tight tracking-tight animate-fade-slide-up delay-100" style={{ animationFillMode: "both" }}>
                  Detect Scams.<br />
                  <span className="shimmer-text">Protect Yourself.</span>
                </h1>
                <p className="text-slate-400 text-sm sm:text-base mt-3 leading-relaxed max-w-sm mx-auto animate-fade-slide-up delay-200" style={{ animationFillMode: "both" }}>
                  Paste any suspicious message below. Our pattern engine analyzes it instantly and returns a trust verdict.
                </p>
              </div>
              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 mt-6 mb-6 animate-fade-slide-up delay-300" style={{ animationFillMode: "both" }}>
                {[
                  { value: 8, suffix: "+", label: "Risk pattern types" },
                  { value: 2, suffix: "s",  label: "Time to verdict" },
                  { value: 100, suffix: "%", label: "Runs locally" },
                ].map((stat, i) => (
                  <div key={i} className="bg-slate-900/80 border border-slate-700/60 rounded-xl py-3 px-2 flex flex-col items-center gap-1">
                    <StatCounter value={stat.value} suffix={stat.suffix} label={stat.label} delay={i * 150} />
                  </div>
                ))}
              </div>
              {/* Feature cards */}
              <div className="grid grid-cols-3 gap-2 animate-fade-slide-up delay-400" style={{ animationFillMode: "both" }}>
                <FeatureCard icon={Zap}        title="Instant"   desc="Verdict in under 2 seconds"       accentClass="bg-red-600" />
                <FeatureCard icon={Lock}       title="Private"   desc="Nothing leaves your device"       accentClass="bg-slate-700" />
                <FeatureCard icon={TrendingUp} title="Smart"     desc="8+ scam pattern categories"       accentClass="bg-slate-700" />
              </div>
            </div>
          </section>

          {/* Input + CTA section */}
          <section className="max-w-2xl mx-auto px-4 py-8" aria-label="Message analysis input">
            {/* Section label */}
            <div className="flex items-center gap-3 mb-5 animate-fade-slide-up" style={{ animationFillMode: "both" }}>
              <div className="h-px flex-1 bg-slate-200" />
              <p className="text-[11px] font-bold tracking-widest text-slate-400 uppercase">Analyze a message</p>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Editable message card */}
            <div className="animate-fade-slide-up delay-100" style={{ animationFillMode: "both" }}>
              <MessageInputCard
                message={message}
                source={source}
                onMessageChange={setMessage}
                onSourceChange={setSource}
                onAnalyze={handleAnalyze}
              />
            </div>

            {/* Helper text */}
            <p className="text-xs text-slate-400 mt-2 px-1 animate-fade-slide-up delay-150" style={{ animationFillMode: "both" }}>
              Try editing the message above — paste a real suspicious message or type your own.
            </p>

            {/* CTA */}
            <div className="mt-4 animate-fade-slide-up delay-200" style={{ animationFillMode: "both" }}>
              <div className="relative">
                <span className="absolute inset-0 rounded-2xl animate-ripple bg-red-500/20 pointer-events-none" aria-hidden="true" />
                <button
                  id="analyze-btn"
                  onClick={handleAnalyze}
                  disabled={!message.trim()}
                  aria-label="Run full risk analysis on this message"
                  className="relative w-full bg-red-600 hover:bg-red-700 disabled:bg-slate-300 disabled:cursor-not-allowed active:scale-[0.98] text-white font-bold text-base py-4 rounded-2xl shadow-lg transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 flex items-center justify-center gap-2.5"
                >
                  <ScanLine size={18} aria-hidden="true" />
                  Run Risk Analysis
                  <ChevronRight size={16} aria-hidden="true" className="opacity-70" />
                </button>
              </div>
              <p className="text-center text-xs text-slate-400 mt-3 flex items-center justify-center gap-1.5">
                <Lock size={11} aria-hidden="true" />
                All analysis happens locally · No data leaves your device
              </p>
            </div>

            {/* How it works */}
            <div className="mt-8 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm animate-fade-slide-up delay-300" style={{ animationFillMode: "both" }}>
              <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                <p className="text-xs font-bold tracking-widest text-slate-500 uppercase">How it works</p>
                <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">3 steps</span>
              </div>
              <div className="px-5 py-5 relative">
                <div className="absolute left-[39px] top-10 bottom-10 w-px bg-slate-100" aria-hidden="true" />
                <div className="flex flex-col gap-6">
                  {[
                    { n: "1", t: "Paste or type your message", d: "Enter any suspicious WhatsApp, SMS, or email message into the text box above." },
                    { n: "2", t: "Pattern analysis runs locally", d: "Our engine scans for urgency tactics, prize claims, suspicious links, threats, and 5 more categories." },
                    { n: "3", t: "Verdict & guidance delivered", d: "Get a HIGH / MEDIUM / LOW verdict with indicators, evidence, and clear next steps." },
                  ].map(({ n, t, d }) => (
                    <div key={n} className="flex gap-4 items-start">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-900 border-2 border-slate-700 flex items-center justify-center">
                        <span className="text-xs font-black text-white">{n}</span>
                      </div>
                      <div className="pt-0.5">
                        <p className="text-sm font-bold text-slate-800">{t}</p>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{d}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Trust badges */}
            <div className="mt-6 flex flex-wrap justify-center gap-3 animate-fade-slide-up delay-400" style={{ animationFillMode: "both" }}>
              {[
                { icon: Lock, label: "No data stored" },
                { icon: Shield, label: "Privacy-first" },
                { icon: CheckCircle, label: "8+ scam patterns" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-white border border-slate-200 rounded-full px-3 py-1.5 shadow-sm">
                  <Icon size={11} className="text-slate-400" aria-hidden="true" />
                  {label}
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* ── LOADING ── */}
      {appState === "loading" && (
        <main className="max-w-2xl mx-auto px-4 py-6 pb-20">
          <LoadingState />
        </main>
      )}

      {/* ── RESULT ── */}
      {appState === "result" && result && (
        <main className={`max-w-2xl mx-auto px-4 py-6 pb-20 flex flex-col gap-4 transition-opacity duration-500 ${resultVisible ? "opacity-100" : "opacity-0"}`}>
          {/* Status bar */}
          <div className="flex items-center justify-between px-0.5 animate-fade-slide-up">
            <div className="flex items-center gap-2">
              <CheckCircle size={13} className="text-green-500" aria-hidden="true" />
              <p className="text-xs font-semibold text-slate-500">Analysis complete</p>
            </div>
            <p className="text-[10px] text-slate-400 font-mono">ID: {result.analysisId}</p>
          </div>

          {/* 1. Verdict */}
          <div className="animate-fade-slide-up delay-100" style={{ animationFillMode: "both" }}>
            <VerdictCard verdict={result.verdict} confidenceScore={result.confidenceScore} summary={result.summary} />
          </div>

          {/* 2. Claim */}
          <div className="animate-fade-slide-up delay-200" style={{ animationFillMode: "both" }}>
            <ClaimSummary
              claim={claimInfo}
              analysisId={result.analysisId}
              highlightedKeywords={result.highlightedKeywords}
            />
          </div>

          {/* 3. Indicators */}
          <div className="animate-fade-slide-up delay-300" style={{ animationFillMode: "both" }}>
            <RiskIndicators indicators={result.indicators} />
          </div>

          {/* 4. Actions */}
          <div className="animate-fade-slide-up delay-400" style={{ animationFillMode: "both" }}>
            <RecommendedActions recommendations={result.recommendations} />
          </div>

          {/* 5. Evidence */}
          <div className="animate-fade-slide-up delay-500" style={{ animationFillMode: "both" }}>
            <EvidenceAccordion evidence={result.evidence} />
          </div>

          {/* Bottom actions */}
          <div className="flex gap-3 pt-1 animate-fade-slide-up delay-600" style={{ animationFillMode: "both" }}>
            <button onClick={handleCopyReport} className="flex-1 flex items-center justify-center gap-2 border border-slate-200 bg-white text-slate-700 font-semibold text-sm py-3.5 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm">
              <Copy size={14} aria-hidden="true" />Copy Report
            </button>
            <button onClick={() => setAppState("landing")} className="flex-1 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm py-3.5 rounded-2xl transition-colors shadow-sm">
              <RotateCcw size={14} aria-hidden="true" />Analyze Another
            </button>
          </div>

          <p className="text-center text-[11px] text-slate-400 pb-2 leading-relaxed animate-fade-slide-up delay-700" style={{ animationFillMode: "both" }}>
            Based on local pattern analysis only. Always apply your own judgment before taking action.
          </p>
        </main>
      )}

      <Toast show={showToast} onHide={() => setShowToast(false)} />
    </div>
  );
}
