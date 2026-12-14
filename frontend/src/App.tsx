import React, { useRef, useState } from "react";
import {
  Compass,
  UploadCloud,
  FileText,
  X,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  AlertCircle,
  Copy,
  Check,
  ShieldCheck,
} from "lucide-react";
import { analyzeResumeAgainstJd, type NormalizedAnalysis } from "./services/api";
export default function App() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<NormalizedAnalysis | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const handleSelectFile = (selected: File | undefined) => {
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      setFile(null);
      setError("Please upload a valid .pdf resume file.");
      return;
    }
    setError(null);
    setFile(selected);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleSelectFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !jd.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await analyzeResumeAgainstJd(file, jd.trim());
      setAnalysis(result);
    } catch (err) {
      setAnalysis(null);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while analyzing your resume."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyReport = async () => {
    if (!analysis) return;
    const text = [
      `Fit Verdict: ${analysis.verdictLabel} (${analysis.matched ? "Yes" : "No"})`,
      "",
      "Skill & Experience Gaps:",
      ...(analysis.gapsList.length
        ? analysis.gapsList.map((g) => `- ${g}`)
        : ["- None listed"]),
      "",
      "Grounded Improvements:",
      ...(analysis.improvementsList.length
        ? analysis.improvementsList.map((i) => `- ${i}`)
        : ["- None listed"]),
    ].join("\n");

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 antialiased selection:bg-amber-400/25 selection:text-amber-200">
      {/* Top Bar — No Login / Signup / Pricing */}
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#0b0f19]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">
                RoleFit <span className="text-amber-400">Studio</span>
              </span>
              <p className="hidden text-xs text-slate-400 sm:block">
                Evidence-first Resume vs. Job Description evaluation
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Fact-Grounded Mode</span>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:py-9">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Panel: Resume Upload & JD */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-5 rounded-2xl border border-slate-800 bg-[#111827] p-5 shadow-2xl sm:p-6 lg:col-span-5"
          >
            <div>
              <span className="inline-block rounded-md border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                Input Workspace
              </span>
              <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-[28px]">
                Measure fit without inflating claims.
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                Upload your PDF resume and paste the target Job Description to spot real gaps
                and tighten bullets around verified experience.
              </p>
            </div>

            {/* PDF Dropzone */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Resume (PDF)
              </label>

              {!file ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition ${
                    isDragging
                      ? "border-amber-400 bg-amber-400/10"
                      : "border-slate-700/90 bg-[#0b0f19]/70 hover:border-amber-400/60 hover:bg-[#0b0f19]"
                  }`}
                >
                  <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800/90 text-amber-400 transition group-hover:scale-105">
                    <UploadCloud className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-slate-200">
                    Drop resume PDF here or{" "}
                    <span className="text-amber-400 underline underline-offset-4">
                      choose file
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    PDF format &bull; Processed via FastAPI agent
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-xl border border-amber-400/35 bg-amber-400/5 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-amber-400">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {(file.size / 1024).toFixed(1)} KB &bull; Ready to evaluate
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setFile(null);
                      setError(null);
                    }}
                    aria-label="Remove resume file"
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-40"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => handleSelectFile(e.target.files?.[0])}
              />
            </div>

            {/* Job Description Input */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="target-jd"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Target Job Description
                </label>
                <span className="text-xs text-slate-500">{jd.length} chars</span>
              </div>
              <textarea
                id="target-jd"
                rows={7}
                value={jd}
                disabled={isLoading}
                onChange={(e) => setJd(e.target.value)}
                placeholder="Paste role responsibilities, required stack, and seniority details..."
                className="w-full resize-y rounded-xl border border-slate-700/90 bg-[#0b0f19]/80 p-3.5 text-sm leading-relaxed text-slate-100 placeholder-slate-500 transition focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !file || !jd.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Running Agent Pipeline...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Evaluate Role Fit</span>
                </>
              )}
            </button>
          </form>

          {/* Right Panel: Structured Report */}
          <section className="flex min-h-[480px] flex-col justify-between rounded-2xl border border-slate-800 bg-[#111827] p-5 shadow-2xl sm:p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Evaluation Report
                </span>
              </div>

              <div className="flex items-center gap-2">
                {file && (
                  <span className="hidden max-w-[180px] truncate rounded-md bg-slate-800 px-2.5 py-1 text-xs text-slate-300 sm:inline-block">
                    {file.name}
                  </span>
                )}
                {analysis && (
                  <button
                    type="button"
                    onClick={handleCopyReport}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:text-white"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-indigo-300" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-amber-400" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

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
              <div className="my-auto rounded-xl border border-rose-500/35 bg-rose-500/10 p-5 text-rose-200">
                <div className="flex items-center gap-2 font-semibold text-rose-300">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>Analysis Request Failed</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed">{error}</p>
              </div>
            ) : !analysis ? (
              <div className="my-auto flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700 bg-[#0b0f19] text-indigo-300">
                  <Compass className="h-6 w-6" />
                </div>
                <h2 className="text-base font-semibold text-white">
                  No evaluation generated yet
                </h2>
                <p className="mt-1 max-w-sm text-sm text-slate-400">
                  Attach a PDF resume and paste a job description on the left to inspect
                  alignment, gaps, and grounded bullet edits.
                </p>
              </div>
            ) : (
              <div className="my-5 space-y-6">
                {/* Verdict Card */}
                <div
                  className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
                    analysis.matched
                      ? "border-indigo-400/35 bg-indigo-500/10"
                      : "border-amber-400/35 bg-amber-400/10"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {analysis.matched ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-300" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                    )}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Match Outcome
                      </p>
                      <p className="mt-0.5 text-base font-bold text-white">
                        {analysis.verdictLabel}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      analysis.matched
                        ? "bg-indigo-400/20 text-indigo-200"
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
                    <ul className="space-y-2 rounded-xl border border-slate-800 bg-[#0b0f19]/75 p-4 text-sm text-slate-200">
                      {analysis.gapsList.map((gap, index) => (
                        <li key={index} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                          <span>{gap}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-xl border border-slate-800 bg-[#0b0f19]/75 p-4 text-sm text-slate-400">
                      No gaps reported.
                    </p>
                  )}
                </div>

                {/* Grounded Improvements */}
                <div>
                  <div className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-indigo-300">
                    <Lightbulb className="h-4 w-4" />
                    <h3>Grounded Bullet &amp; Resume Improvements</h3>
                  </div>
                  {analysis.improvementsList.length > 0 ? (
                    <ul className="space-y-2 rounded-xl border border-slate-800 bg-[#0b0f19]/75 p-4 text-sm text-slate-200">
                      {analysis.improvementsList.map((item, index) => (
                        <li key={index} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-xl border border-slate-800 bg-[#0b0f19]/75 p-4 text-sm text-slate-400">
                      No bullet suggestions returned.
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="border-t border-slate-800 pt-3 text-xs text-slate-500">
              Output stays strictly grounded in your uploaded PDF without fabricated metrics or skills.
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}