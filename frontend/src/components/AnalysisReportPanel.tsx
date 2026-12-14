// src/components/AnalysisReportPanel.tsx
import {
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  AlertCircle,
  Compass,
} from "lucide-react";
import { NormalizedAnalysis } from "../types/matcher";

interface AnalysisReportPanelProps {
  analysis: NormalizedAnalysis | null;
  isLoading: boolean;
  error: string | null;
  fileName?: string;
}

export function AnalysisReportPanel({
  analysis,
  isLoading,
  error,
  fileName,
}: AnalysisReportPanelProps) {
  return (
    <section className="flex min-h-[460px] flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5 shadow-xl sm:p-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Fit &amp; Gap Report
          </span>
        </div>
        {fileName && (
          <span className="max-w-[210px] truncate rounded-md bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
            {fileName}
          </span>
        )}
      </div>

      {/* States */}
      {isLoading ? (
        <div className="my-auto space-y-4 py-8">
          <div className="h-16 animate-pulse rounded-xl bg-slate-800/80" />
          <div className="space-y-2.5">
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-800" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-800/70" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-slate-800/70" />
          </div>
          <div className="space-y-2.5 pt-2">
            <div className="h-4 w-2/5 animate-pulse rounded bg-slate-800" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-800/70" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-slate-800/70" />
          </div>
        </div>
      ) : error ? (
        <div className="my-auto rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-rose-200">
          <div className="flex items-center gap-2.5 font-semibold text-rose-300">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>Could not complete analysis</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-rose-200/90">{error}</p>
        </div>
      ) : !analysis ? (
        <div className="my-auto flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700 bg-slate-950 text-teal-400">
            <Compass className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-white">Your report will appear here</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-400">
            Upload a PDF resume and add a Job Description on the left to inspect role fit,
            missing skills, and grounded bullet suggestions.
          </p>
        </div>
      ) : (
        <div className="my-5 space-y-6">
          {/* Verdict Banner */}
          <div
            className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
              analysis.matched
                ? "border-emerald-500/35 bg-emerald-500/10"
                : "border-amber-500/35 bg-amber-500/10"
            }`}
          >
            <div className="flex items-start gap-3">
              {analysis.matched ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              ) : (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              )}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Role Alignment
                </p>
                <p className="mt-0.5 text-base font-bold text-white">
                  {analysis.verdictLabel}
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                analysis.matched
                  ? "bg-emerald-400/20 text-emerald-300"
                  : "bg-amber-400/20 text-amber-300"
              }`}
            >
              Matched: {analysis.matched ? "Yes" : "No"}
            </span>
          </div>

          {/* Gaps */}
          <div>
            <div className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-amber-300">
              <AlertTriangle className="h-4 w-4" />
              <h3>Skill &amp; Experience Gaps</h3>
            </div>
            {analysis.gapsList.length > 0 ? (
              <ul className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-200">
                {analysis.gapsList.map((gap, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span>{gap}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                No explicit gaps returned.
              </p>
            )}
          </div>

          {/* Improvements */}
          <div>
            <div className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-emerald-300">
              <Lightbulb className="h-4 w-4" />
              <h3>Grounded Improvements &amp; Bullet Refinements</h3>
            </div>
            {analysis.improvementsList.length > 0 ? (
              <ul className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-200">
                {analysis.improvementsList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-400">
                No improvement notes returned.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Footer note */}
      <div className="border-t border-slate-800 pt-3 text-xs text-slate-500">
        Suggestions stay anchored to your resume text without inventing metrics or experience.
      </div>
    </section>
  );
}