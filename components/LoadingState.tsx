"use client";

import { useEffect, useState } from "react";
import { CheckCircle, Loader2 } from "lucide-react";

const STEPS = [
  "Scanning language patterns…",
  "Checking sender reputation…",
  "Verifying claim details…",
  "Generating verdict…",
];

export default function LoadingState() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        const next = prev + 1;
        setCompletedSteps((c) => [...c, prev]);
        if (next >= STEPS.length) {
          clearInterval(interval);
        }
        return Math.min(next, STEPS.length - 1);
      });
    }, 450);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      role="status"
      aria-label="Analyzing claim, please wait"
      aria-live="polite"
      className="flex flex-col gap-5 w-full"
    >
      {/* Analysis steps */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
            </span>
            <p className="text-xs font-semibold text-slate-600">
              DAM analysis in progress
            </p>
          </div>
        </div>
        <div className="px-5 py-4 flex flex-col gap-3">
          {STEPS.map((step, i) => {
            const isDone = completedSteps.includes(i);
            const isActive = currentStep === i && !isDone;
            return (
              <div key={i} className="flex items-center gap-3">
                <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                  {isDone ? (
                    <CheckCircle size={16} className="text-green-500" />
                  ) : isActive ? (
                    <Loader2 size={16} className="text-slate-400 animate-spin" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border-2 border-slate-200" />
                  )}
                </div>
                <span
                  className={`text-sm transition-colors duration-200 ${
                    isDone
                      ? "text-slate-400 line-through"
                      : isActive
                      ? "text-slate-800 font-semibold"
                      : "text-slate-300"
                  }`}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Skeleton: Verdict card */}
      <div className="bg-red-50 border border-red-100 rounded-2xl overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-red-200 to-red-300 animate-pulse" />
        <div className="px-5 py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-100 rounded-xl animate-pulse" />
              <div className="space-y-2">
                <div className="h-3 w-14 bg-red-100 rounded animate-pulse" />
                <div className="h-5 w-24 bg-red-200 rounded animate-pulse" />
                <div className="h-3 w-20 bg-red-100 rounded-full animate-pulse" />
              </div>
            </div>
            <div className="w-28 h-16 bg-red-100 rounded-xl animate-pulse" />
          </div>
          <div className="mt-4 h-px bg-red-100" />
          <div className="mt-4 space-y-2">
            <div className="h-3 w-full bg-red-100 rounded animate-pulse" />
            <div className="h-3 w-3/4 bg-red-100 rounded animate-pulse" />
          </div>
          <div className="mt-4">
            <div className="h-1.5 bg-red-100 rounded-full overflow-hidden">
              <div className="h-full w-2/3 bg-red-200 rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* Skeleton: Claim card */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
          <div className="h-3 w-32 bg-slate-200 rounded animate-pulse" />
        </div>
        <div className="px-5 py-5 space-y-2">
          <div className="h-3 w-full bg-slate-100 rounded animate-pulse" />
          <div className="h-3 w-5/6 bg-slate-100 rounded animate-pulse" />
          <div className="h-3 w-2/3 bg-slate-100 rounded animate-pulse" />
        </div>
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex gap-6">
          <div className="h-3 w-28 bg-slate-200 rounded animate-pulse" />
          <div className="h-3 w-20 bg-slate-200 rounded animate-pulse" />
        </div>
      </div>

      {/* Skeleton: Indicators */}
      <div className="space-y-2.5">
        <div className="flex justify-between">
          <div className="h-3 w-28 bg-slate-200 rounded animate-pulse" />
          <div className="h-3 w-16 bg-slate-100 rounded-full animate-pulse" />
        </div>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white border border-slate-200 rounded-xl px-4 py-3.5 flex gap-3 items-center shadow-sm"
          >
            <div className="w-5 h-5 rounded-full bg-slate-100 animate-pulse flex-shrink-0" />
            <div className="w-8 h-8 bg-slate-100 rounded-lg animate-pulse flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-3/4 bg-slate-200 rounded animate-pulse" />
              <div className="h-3 w-20 bg-slate-100 rounded-full animate-pulse" />
            </div>
            <div className="w-4 h-4 bg-slate-100 rounded animate-pulse flex-shrink-0" />
          </div>
        ))}
      </div>

      <span className="sr-only">Analyzing message for risk patterns…</span>
    </div>
  );
}
