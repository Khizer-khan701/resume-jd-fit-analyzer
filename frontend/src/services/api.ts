export type MatchVerdict = "Yes" | "No" | string;

export interface AgentResponse {
  matched: MatchVerdict;
  gaps: string | string[];
  improvements?: string | string[];
  improvemets?: string | string[];
}

export interface NormalizedAnalysis {
  matched: boolean;
  verdictLabel: string;
  gapsList: string[];
  improvementsList: string[];
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

function toBulletArray(value?: string | string[]): string[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => item.trim()).filter(Boolean);
  }
  return value
    .split(/\r?\n|•|-\s+/)
    .map((line) => line.replace(/^\d+[.)]\s*/, "").trim())
    .filter(Boolean);
}

export async function analyzeResumeAgainstJd(
  file: File,
  jd: string
): Promise<NormalizedAnalysis> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("jd", jd);

  const response = await fetch(`${API_BASE_URL}/resume/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const errJson = await response.json();
      if (errJson?.detail) {
        errorMessage =
          typeof errJson.detail === "string"
            ? errJson.detail
            : JSON.stringify(errJson.detail);
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(errorMessage);
  }

  const data: AgentResponse = await response.json();
  const isMatched = data.matched?.trim().toLowerCase() === "yes";
  const rawImprovements = data.improvements ?? data.improvemets;

  return {
    matched: isMatched,
    verdictLabel: isMatched
      ? "Strong Role Alignment"
      : "Gaps Identified — Refine Before Applying",
    gapsList: toBulletArray(data.gaps),
    improvementsList: toBulletArray(rawImprovements),
  };
}