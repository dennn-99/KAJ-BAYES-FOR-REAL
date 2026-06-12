"use client";

import { FileAudio, FileImage, Newspaper, ScanSearch, Video } from "lucide-react";
import { useState } from "react";

import { ScoreGauge } from "@/components/ScoreGauge";
import { AnalysisResult, analyzeFile, analyzeText, analyzeVideo } from "@/lib/api";

type Mode = "text" | "image" | "audio" | "video";

export default function Home() {
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("Viral sebelum dihapus, klaim ini tanpa bukti dan membuat warga panik.");
  const [videoLink, setVideoLink] = useState("");
  const [videoContext, setVideoContext] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runAnalysis() {
    setLoading(true);
    setError("");
    try {
      let nextResult;
      if (mode === "text") nextResult = await analyzeText(text);
      else if (mode === "video") nextResult = await analyzeVideo(videoLink, videoContext, file || undefined);
      else nextResult = file ? await analyzeFile(mode, file) : null;

      if (!nextResult) {
        throw new Error("Pilih file terlebih dahulu");
      }
      setResult(nextResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analisis gagal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <h1 className="brand">KAJ AI</h1>
        <p className="muted">Platform deteksi misinformasi multimodal untuk teks, gambar, dan audio.</p>
      </aside>

      <section className="main">
        <div className="toolbar">
          <div className="tabs" role="tablist">
            <button className={`tab ${mode === "text" ? "active" : ""}`} onClick={() => setMode("text")}>
              <Newspaper size={16} /> Teks
            </button>
            <button className={`tab ${mode === "image" ? "active" : ""}`} onClick={() => setMode("image")}>
              <FileImage size={16} /> Gambar
            </button>
            <button className={`tab ${mode === "audio" ? "active" : ""}`} onClick={() => setMode("audio")}>
              <FileAudio size={16} /> Audio
            </button>
            <button className={`tab ${mode === "video" ? "active" : ""}`} onClick={() => setMode("video")}>
              <Video size={16} /> Video
            </button>
          </div>
        </div>

        <div className="workspace">
          <section className="panel">
            {mode === "text" ? (
              <textarea value={text} onChange={(event) => setText(event.target.value)} aria-label="Teks untuk dianalisis" />
            ) : mode === "video" ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input type="text" placeholder="Link Video" value={videoLink} onChange={e => setVideoLink(e.target.value)} className="w-full p-2 border rounded" />
                <textarea placeholder="Caption/Transkrip" value={videoContext} onChange={e => setVideoContext(e.target.value)} className="w-full p-2 border rounded" />
                <input type="file" accept="video/*" onChange={e => setFile(e.target.files?.[0] ?? null)} />
              </div>
            ) : (
              <input
                className="fileInput"
                type="file"
                accept={mode === "image" ? "image/*" : "audio/*"}
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
            )}
            <button className="primary" onClick={runAnalysis} disabled={loading}>
              <ScanSearch size={18} />
              {loading ? "Menganalisis" : "Analisis"}
            </button>
            {error ? <p className="muted">{error}</p> : null}
          </section>

          <aside className="panel">
            {result ? (
              <>
                <ScoreGauge label="Credibility Score" value={result.credibility_score} tone="good" />
                <ScoreGauge label="Misinformation Risk" value={result.misinformation_risk_score} tone="risk" />
                <ScoreGauge label="AI Generated Probability" value={result.ai_generated_probability} tone="warn" />
                
                <div className="result-meta" style={{ marginTop: '1rem', fontSize: '0.9rem' }}>
                  <p><strong>Analisis:</strong> {result.label.toUpperCase()}</p>
                  <p><strong>Metode:</strong> {result.method}</p>
                  <p><strong>Keyakinan:</strong> {Math.round(result.confidence_score * 100)}%</p>
                </div>

                <h4 style={{ marginTop: '1rem' }}>Faktor Risiko:</h4>
                <ul className="riskList">
                  {result.risk_factors.map((factor) => (
                    <li key={factor}>{factor}</li>
                  ))}
                </ul>

                <h4 style={{ marginTop: '1rem' }}>Rekomendasi:</h4>
                <ul className="recommendationList" style={{ paddingLeft: '1.2rem', fontSize: '0.9rem', color: '#666' }}>
                  {result.recommendations?.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
                <p>{result.explanation}</p>
              </>
            ) : (
              <div className="empty">Hasil analisis akan tampil di sini.</div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
