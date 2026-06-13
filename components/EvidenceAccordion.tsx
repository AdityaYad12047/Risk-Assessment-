"use client";

import { useState } from "react";
import { ChevronDown, FileSearch, Circle } from "lucide-react";

interface EvidenceAccordionProps {
  evidence: string[];
}

export default function EvidenceAccordion({ evidence }: EvidenceAccordionProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section aria-labelledby="evidence-btn">
      <button
        id="evidence-btn"
        aria-expanded={isOpen}
        aria-controls="evidence-panel"
        onClick={() => setIsOpen((p) => !p)}
        className="w-full flex items-center justify-between px-4 py-3.5 bg-white border border-slate-200 rounded-xl shadow-sm text-left hover:bg-slate-50 active:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
      >
        <span className="flex items-center gap-2.5">
          <span className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0" aria-hidden="true">
            <FileSearch size={14} className="text-slate-500" />
          </span>
          <span className="text-sm font-semibold text-slate-700">
            View Supporting Evidence
          </span>
          <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full">
            {evidence.length}
          </span>
        </span>
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={`text-slate-400 flex-shrink-0 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Panel */}
      <div
        id="evidence-panel"
        role="region"
        aria-labelledby="evidence-btn"
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-96 opacity-100 mt-2" : "max-h-0 opacity-0 mt-0"
        }`}
      >
        <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-200 bg-white">
            <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
              Pattern Analysis Findings
            </p>
          </div>
          <ul role="list" aria-label="Supporting evidence" className="divide-y divide-slate-100">
            {evidence.map((item, index) => (
              <li key={index} className="px-4 py-3.5 flex gap-3 items-start">
                <Circle
                  size={6}
                  aria-hidden="true"
                  className="text-slate-400 flex-shrink-0 mt-1.5 fill-slate-400"
                />
                <p className="text-xs text-slate-600 leading-relaxed">{item}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
