// src/components/UploadFormPanel.tsx
import React, { useRef, useState } from "react";
import { FileText, UploadCloud, X, Sparkles, Loader2 } from "lucide-react";

interface UploadFormPanelProps {
  file: File | null;
  jd: string;
  isLoading: boolean;
  onFileChange: (file: File | null) => void;
  onJdChange: (jd: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function UploadFormPanel({
  file,
  jd,
  isLoading,
  onFileChange,
  onJdChange,
  onSubmit,
}: UploadFormPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleSelectedFile = (selected: File | undefined) => {
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      onFileChange(null);
      return;
    }
    onFileChange(selected);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    handleSelectedFile(droppedFile);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-5 shadow-xl sm:p-6"
    >
      <div>
        <span className="inline-block rounded-md bg-teal-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
          Step 1 &bull; Resume &amp; Role
        </span>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Check how your resume aligns with the role.
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
          Drop your PDF resume and paste the target Job Description. Get honest skill gaps and
          truthful bullet refinements—zero fabricated claims.
        </p>
      </div>

      {/* PDF Dropzone */}
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
          Resume PDF
        </label>

        {!file ? (
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
            }}
            className={`group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
              isDragging
                ? "border-emerald-400 bg-emerald-500/10"
                : "border-slate-700 bg-slate-950/60 hover:border-emerald-400/60 hover:bg-slate-900"
            }`}
          >
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-800 text-emerald-400 transition group-hover:scale-105">
              <UploadCloud className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-slate-200">
              Drop your resume PDF here, or{" "}
              <span className="text-emerald-400 underline underline-offset-4">browse</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">PDF files only &bull; Parsed cleanly on server</p>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{file.name}</p>
                <p className="text-xs text-slate-400">
                  {(file.size / 1024).toFixed(1)} KB &bull; Ready
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onFileChange(null)}
              disabled={isLoading}
              aria-label="Remove file"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => handleSelectedFile(e.target.files?.[0])}
        />
      </div>

      {/* Job Description */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="jd-input"
            className="text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Target Job Description
          </label>
          <span className="text-xs text-slate-500">{jd.length} chars</span>
        </div>
        <textarea
          id="jd-input"
          rows={7}
          value={jd}
          onChange={(e) => onJdChange(e.target.value)}
          disabled={isLoading}
          placeholder="Paste the job responsibilities, required skills, and experience expectations here..."
          className="w-full resize-y rounded-xl border border-slate-700/90 bg-slate-950/75 p-3.5 text-sm leading-relaxed text-slate-100 placeholder-slate-500 transition focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading || !file || !jd.trim()}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Running Multi-Step Fit Analysis...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>Analyze Fit &amp; Refine Bullets</span>
          </>
        )}
      </button>
    </form>
  );
}