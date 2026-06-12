export type AnalysisResult = {
  credibility_score: number;
  misinformation_risk_score: number;
  ai_generated_probability: number;
  confidence_score: number;
  origin: string;
  label: string;
  modality: "text" | "image" | "audio" | "video";
  content_type: string;
  method: string;
  risk_factors: string[];
  recommendations: string[];
  explanation: string;
};

const isBrowser = typeof window !== "undefined";
// Gunakan default localhost jika environment variable belum ter-load sempurna di mode dev
const API_BASE_URL = (isBrowser ? process.env.NEXT_PUBLIC_API_BASE_URL : "http://localhost:8000") || "http://localhost:8000";

export async function analyzeText(text: string, token?: string): Promise<AnalysisResult> {
  const response = await fetch(`${API_BASE_URL}/api/v1/analyze/text`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ text, source: "web", language: "id" })
  });
  if (!response.ok) {
    throw new Error("Analisis teks gagal");
  }
  return response.json();
}

export async function analyzeVideo(link: string, context: string, file?: File, token?: string): Promise<AnalysisResult> {
  const formData = new FormData();
  formData.append("link", link);
  formData.append("context", context);
  if (file) formData.append("file", file);
  const response = await fetch(`${API_BASE_URL}/api/v1/analyze/video`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: formData
  });
  return response.json();
}

export async function analyzeFile(kind: "image" | "audio", file: File, token?: string): Promise<AnalysisResult> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_BASE_URL}/api/v1/analyze/${kind}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: formData
  });
  if (!response.ok) {
    throw new Error(`Analisis ${kind} gagal`);
  }
  return response.json();
}
