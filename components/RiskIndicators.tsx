"use client";

import { useState } from "react";
import { RiskIndicator } from "@/types/assessment";
import { AlertTriangle, AlertCircle, ChevronDown } from "lucide-react";

interface RiskIndicatorsProps {
  indicators: RiskIndicator[];
}

const severityConfig = {
  HIGH: {
    label: "High",
    bg: "bg-red-50",
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
    badge: "bg-red-100 text-red-700",
    border: "border-red-100",
    icon: AlertTriangle,
  },
  MEDIUM: {
    label: "Medium",
    bg: "bg-amber-50",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    badge: "bg-amber-100 text-amber-700",
    border: "border-amber-100",
    icon: AlertCircle,
  },
  LOW: {
    label: "Low",
    bg: "bg-slate-50",
    iconBg: "bg-slate-100",
    iconColor: "text-slate-500",
    badge: "bg-slate-100 text-slate-600",
    border: "border-slate-100",
    icon: AlertCircle,
  },
};

function IndicatorItem({
  indicator,
  index,
}: {
  indicator: RiskIndicator;
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const config = severityConfig[indicator.severity];
  const Icon = config.icon;

  return (
    <li className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      <button
        onClick={() => setExpanded((p) => !p)}
        aria-expanded={expanded}
        aria-controls={`indicator-desc-${index}`}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-400"
      >
        {/* Number + icon */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
            {index + 1}
          </span>
          <span
            className={`w-8 h-8 rounded-lg ${config.iconBg} flex items-center justify-center`}
            aria-hidden="true"
          >
            <Icon size={15} className={config.iconColor} />
          </span>
        </div>

        {/* Title + severity badge */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800 leading-snug">
            {indicator.title}
          </p>
          <span
            className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${config.badge}`}
          >
            {config.label} Severity
          </span>
        </div>

        {/* Chevron */}
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={`text-slate-400 flex-shrink-0 transition-transform duration-200 ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Expandable description */}
      <div
        id={`indicator-desc-${index}`}
        role="region"
        aria-labelledby={`indicator-btn-${index}`}
        className={`overflow-hidden transition-all duration-200 ${
          expanded ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className={`px-4 pb-4 pt-3 ${config.bg} border-t ${config.border}`}>
          <p className="text-xs text-slate-600 leading-relaxed">
            {indicator.description}
          </p>

          {/* Matched keyword chips */}
          {indicator.matchedKeywords.length > 0 && (
            <div className="mt-3">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Matched phrases
              </p>
              <div className="flex flex-wrap gap-1.5">
                {indicator.matchedKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      indicator.severity === "HIGH"
                        ? "bg-red-100 text-red-800 border-red-200"
                        : indicator.severity === "MEDIUM"
                        ? "bg-amber-100 text-amber-800 border-amber-200"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    &ldquo;{kw}&rdquo;
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}


export default function RiskIndicators({ indicators }: RiskIndicatorsProps) {
  return (
    <section aria-labelledby="risk-indicators-heading">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <h2
          id="risk-indicators-heading"
          className="text-xs font-semibold tracking-widest text-slate-500 uppercase"
        >
          Risk Indicators
        </h2>
        <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
          {indicators.length} detected
        </span>
      </div>

      <ul className="flex flex-col gap-2.5" role="list" aria-label="Risk indicators list">
        {indicators.map((indicator, index) => (
          <IndicatorItem key={index} indicator={indicator} index={index} />
        ))}
      </ul>

      <p className="text-[11px] text-slate-400 mt-2.5 px-0.5">
        Tap each indicator to view a detailed explanation.
      </p>
    </section>
  );
}
