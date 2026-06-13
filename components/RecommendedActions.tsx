"use client";

import { Recommendation } from "@/types/assessment";
import { XCircle, AlertCircle, Info } from "lucide-react";

interface RecommendedActionsProps {
  recommendations: Recommendation[];
}

const priorityConfig = {
  critical: {
    icon: XCircle,
    iconColor: "text-red-500",
    iconBg: "bg-red-50",
    label: "Critical",
    labelColor: "text-red-600 bg-red-50",
    rowBg: "hover:bg-red-50/40",
  },
  important: {
    icon: AlertCircle,
    iconColor: "text-amber-500",
    iconBg: "bg-amber-50",
    label: "Important",
    labelColor: "text-amber-700 bg-amber-50",
    rowBg: "hover:bg-amber-50/40",
  },
  suggested: {
    icon: Info,
    iconColor: "text-blue-400",
    iconBg: "bg-blue-50",
    label: "Suggested",
    labelColor: "text-blue-600 bg-blue-50",
    rowBg: "hover:bg-blue-50/30",
  },
};

export default function RecommendedActions({
  recommendations,
}: RecommendedActionsProps) {
  return (
    <section aria-labelledby="actions-heading">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <h2
          id="actions-heading"
          className="text-xs font-semibold tracking-widest text-slate-500 uppercase"
        >
          Recommended Actions
        </h2>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <ul
          role="list"
          aria-label="Recommended actions"
          className="divide-y divide-slate-100"
        >
          {recommendations.map((rec, index) => {
            const config = priorityConfig[rec.priority];
            const Icon = config.icon;
            return (
              <li
                key={index}
                className={`flex items-center gap-3 px-4 py-3.5 transition-colors ${config.rowBg}`}
              >
                {/* Icon */}
                <span
                  aria-hidden="true"
                  className={`flex-shrink-0 w-8 h-8 ${config.iconBg} rounded-full flex items-center justify-center`}
                >
                  <Icon size={15} className={config.iconColor} />
                </span>

                {/* Action text */}
                <span className="text-sm font-medium text-slate-700 flex-1">
                  {rec.action}
                </span>

                {/* Priority tag */}
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${config.labelColor}`}
                >
                  {config.label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
