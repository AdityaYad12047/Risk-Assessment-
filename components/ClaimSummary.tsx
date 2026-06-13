"use client";

import { ClaimInfo } from "@/types/assessment";
import { MessageSquare, Clock, User, Hash } from "lucide-react";

interface ClaimSummaryProps {
  claim: ClaimInfo;
  analysisId?: string;
  highlightedKeywords?: string[];
}

/** Splits text into segments and wraps matching phrases in red <mark> tags */
function HighlightedText({
  text,
  keywords,
}: {
  text: string;
  keywords: string[];
}) {
  if (!keywords.length) return <>{text}</>;

  // Escape regex special chars in each keyword
  const escaped = keywords
    .filter((k) => k.length > 1)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  if (!escaped.length) return <>{text}</>;

  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) => {
        const isHighlighted = keywords.some(
          (k) => k.toLowerCase() === part.toLowerCase()
        );
        if (isHighlighted) {
          return (
            <mark
              key={i}
              className="bg-red-200 text-red-900 rounded-sm px-0.5 not-italic font-semibold"
              aria-label={`Suspicious phrase: ${part}`}
            >
              {part}
            </mark>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export default function ClaimSummary({
  claim,
  analysisId,
  highlightedKeywords = [],
}: ClaimSummaryProps) {
  // Derive channel name from source string
  const channel = claim.source.toLowerCase().includes("email")
    ? "Email"
    : claim.source.toLowerCase().includes("sms")
    ? "SMS"
    : claim.source.toLowerCase().includes("telegram")
    ? "Telegram"
    : claim.source.toLowerCase().includes("instagram")
    ? "Instagram"
    : "WhatsApp";

  const hasHighlights = highlightedKeywords.length > 0;

  return (
    <section
      aria-labelledby="claim-heading"
      className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <h2
          id="claim-heading"
          className="text-xs font-semibold tracking-widest text-slate-500 uppercase"
        >
          Message Under Review
        </h2>
        <div className="flex items-center gap-3">
          {hasHighlights && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
              <span
                className="w-1 h-1 rounded-full bg-red-500"
                aria-hidden="true"
              />
              {highlightedKeywords.length} flagged phrase
              {highlightedKeywords.length !== 1 ? "s" : ""}
            </span>
          )}
          {analysisId && (
            <span className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
              <Hash size={9} aria-hidden="true" />
              {analysisId}
            </span>
          )}
        </div>
      </div>

      {/* Message text with highlights */}
      <div className="px-5 py-4">
        <blockquote
          aria-label="Original message text with highlighted suspicious phrases"
          className="text-slate-800 text-sm leading-relaxed border-l-4 border-red-400 pl-4 py-1 bg-red-50/30 pr-3 rounded-r-lg italic"
        >
          <HighlightedText text={claim.text} keywords={highlightedKeywords} />
        </blockquote>

        {hasHighlights && (
          <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1.5">
            <span
              className="inline-block w-2.5 h-2.5 rounded-sm bg-red-200 border border-red-300"
              aria-hidden="true"
            />
            Highlighted phrases are the specific triggers that raised the risk score.
          </p>
        )}
      </div>

      {/* Metadata */}
      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 grid grid-cols-3 gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold uppercase tracking-wide">
            <User size={10} aria-hidden="true" />
            Source
          </div>
          <span className="text-xs font-medium text-slate-700 truncate">
            {claim.source}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold uppercase tracking-wide">
            <Clock size={10} aria-hidden="true" />
            Received
          </div>
          <span className="text-xs font-medium text-slate-700">
            {claim.received}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold uppercase tracking-wide">
            <MessageSquare size={10} aria-hidden="true" />
            Channel
          </div>
          <span className="text-xs font-medium text-slate-700">{channel}</span>
        </div>
      </div>
    </section>
  );
}
