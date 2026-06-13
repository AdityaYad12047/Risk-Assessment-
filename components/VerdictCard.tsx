"use client";

import { useEffect, useState } from "react";
import { AssessmentResult } from "@/types/assessment";
import { AlertTriangle, CheckCircle, AlertCircle } from "lucide-react";

interface VerdictCardProps {
  verdict: AssessmentResult["verdict"];
  confidenceScore: number;
  summary: string;
}

const verdictConfig = {
  HIGH: {
    label: "High Risk",
    sublabel: "Likely Scam",
    icon: AlertTriangle,
    gradient: "from-red-600 to-red-700",
    bgGradient: "from-red-50 via-red-50 to-rose-50",
    border: "border-red-200",
    badgeBg: "bg-red-600",
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
    barColor: "bg-red-500",
    summaryText: "text-red-900",
    tagBg: "bg-red-100 text-red-700",
    meterFill: "#DC2626",
    score: 87,
  },
  MEDIUM: {
    label: "Medium Risk",
    sublabel: "Proceed with Caution",
    icon: AlertCircle,
    gradient: "from-amber-500 to-amber-600",
    bgGradient: "from-amber-50 via-amber-50 to-yellow-50",
    border: "border-amber-200",
    badgeBg: "bg-amber-500",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    barColor: "bg-amber-500",
    summaryText: "text-amber-900",
    tagBg: "bg-amber-100 text-amber-700",
    meterFill: "#F59E0B",
    score: 54,
  },
  LOW: {
    label: "Low Risk",
    sublabel: "Appears Trustworthy",
    icon: CheckCircle,
    gradient: "from-green-600 to-green-700",
    bgGradient: "from-green-50 via-green-50 to-emerald-50",
    border: "border-green-200",
    badgeBg: "bg-green-600",
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    barColor: "bg-green-500",
    summaryText: "text-green-900",
    tagBg: "bg-green-100 text-green-700",
    meterFill: "#16A34A",
    score: 12,
  },
};

function RiskMeter({
  score,
  color,
  animated,
}: {
  score: number;
  color: string;
  animated: boolean;
}) {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    if (!animated) return;
    let start = 0;
    const end = score;
    const duration = 1200;
    const step = (end / duration) * 16;
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setDisplayScore(end);
        clearInterval(timer);
      } else {
        setDisplayScore(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [score, animated]);

  return (
    <div className="flex flex-col items-center gap-2" aria-hidden="true">
      {/* Arc meter using SVG */}
      <div className="relative w-28 h-16 overflow-hidden">
        <svg viewBox="0 0 120 60" className="w-full h-full">
          {/* Track — butt cap so no rounded dot appears at the right end */}
          <path
            d="M 10 55 A 50 50 0 0 1 110 55"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="10"
            strokeLinecap="butt"
          />
          {/* Fill */}
          <path
            d="M 10 55 A 50 50 0 0 1 110 55"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="157"
            strokeDashoffset={157 - (157 * (animated ? displayScore : 0)) / 100}
            style={{ transition: "stroke-dashoffset 0.05s linear" }}
          />

        </svg>
        {/* Score in center */}
        <div className="absolute inset-0 flex items-end justify-center pb-1">
          <span
            className="text-lg font-black text-slate-800 leading-none"
            style={{ color }}
          >
            {animated ? displayScore : 0}
            <span className="text-xs font-bold">%</span>
          </span>
        </div>
      </div>
      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
        Risk Score
      </p>
    </div>
  );
}

export default function VerdictCard({
  verdict,
  confidenceScore,
  summary,
}: VerdictCardProps) {
  const [animated, setAnimated] = useState(false);
  const config = verdictConfig[verdict];
  const Icon = config.icon;

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <section
      aria-labelledby="verdict-heading"
      aria-live="polite"
      className={`rounded-2xl border ${config.border} bg-gradient-to-br ${config.bgGradient} overflow-hidden`}
    >
      {/* Top colored stripe */}
      <div className={`h-1.5 bg-gradient-to-r ${config.gradient}`} aria-hidden="true" />

      <div className="px-5 py-5">
        {/* Top row: icon + verdict label + risk meter */}
        <div className="flex items-start justify-between gap-4">
          {/* Left: Icon + label */}
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl ${config.iconBg} flex items-center justify-center flex-shrink-0`}
              aria-hidden="true"
            >
              <Icon size={22} className={config.iconColor} />
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-0.5">
                Verdict
              </p>
              <h2
                id="verdict-heading"
                role="status"
                aria-label={`Verdict: ${config.label}`}
                className="text-xl font-black text-slate-900 leading-none"
              >
                {config.label}
              </h2>
              <span
                className={`inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${config.tagBg}`}
              >
                {config.sublabel}
              </span>
            </div>
          </div>

          {/* Right: Arc gauge */}
          <RiskMeter
            score={confidenceScore}
            color={config.meterFill}
            animated={animated}
          />
        </div>

        {/* Divider */}
        <div className="my-4 border-t border-slate-200/70" />

        {/* Summary */}
        <p className={`text-sm leading-relaxed ${config.summaryText} font-medium`}>
          {summary}
        </p>

        {/* Confidence bar */}
        <div className="mt-4" aria-label={`Analysis confidence: ${confidenceScore}%`}>
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
              Pattern match confidence
            </p>
            <p className="text-[10px] font-bold text-slate-600">{confidenceScore}%</p>
          </div>
          <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full ${config.barColor} rounded-full transition-all duration-1000 ease-out`}
              style={{ width: animated ? `${confidenceScore}%` : "0%" }}
              role="progressbar"
              aria-valuenow={confidenceScore}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
