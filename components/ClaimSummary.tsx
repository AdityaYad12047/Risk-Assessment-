"use client";

import { ClaimInfo } from "@/types/assessment";
import { MessageSquare, Clock, User } from "lucide-react";

interface ClaimSummaryProps {
  claim: ClaimInfo;
}

export default function ClaimSummary({ claim }: ClaimSummaryProps) {
  return (
    <section
      aria-labelledby="claim-heading"
      className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
    >
      {/* Section header */}
      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
        <h2
          id="claim-heading"
          className="text-xs font-semibold tracking-widest text-slate-500 uppercase"
        >
          Claim Under Review
        </h2>
      </div>

      {/* Claim text */}
      <div className="px-5 py-4">
        <blockquote
          aria-label="Original claim message"
          className="text-slate-800 text-sm leading-relaxed font-medium border-l-4 border-red-500 pl-4 py-1 italic"
        >
          &ldquo;{claim.text}&rdquo;
        </blockquote>
      </div>

      {/* Metadata row */}
      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex flex-wrap gap-x-6 gap-y-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <User size={13} aria-hidden="true" className="text-slate-400" />
          <span className="font-medium text-slate-600">Source:</span>
          <span>{claim.source}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Clock size={13} aria-hidden="true" className="text-slate-400" />
          <span className="font-medium text-slate-600">Received:</span>
          <span>{claim.received}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <MessageSquare
            size={13}
            aria-hidden="true"
            className="text-slate-400"
          />
          <span className="font-medium text-slate-600">Channel:</span>
          <span>WhatsApp</span>
        </div>
      </div>
    </section>
  );
}
