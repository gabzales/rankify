"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import OcrProgress from "./OcrProgress";
import OcrReviewTable, { type ReviewRow } from "./OcrReviewTable";
import { parseOcrText } from "@/lib/ocr/parser";
import { commitMatchResult } from "@/lib/actions/match-results";
import { isUnlimitedCredits } from "@/lib/credits-shared";

type Stage = "idle" | "preview" | "running" | "review" | "committing" | "done" | "error";

export default function OcrWorkspace({
  matchId,
  teamOptions,
  userCredits,
}: {
  matchId: string;
  teamOptions: { id: string; name: string }[];
  userCredits: number;
}) {
  const router = useRouter();
  const unlimited = isUnlimitedCredits(userCredits);
  const outOfCredits = !unlimited && userCredits <= 0;
  const [stage, setStage] = useState<Stage>("idle");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [rows, setRows] = useState<ReviewRow[]>([]);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [commitError, setCommitError] = useState<string | null>(null);

  const handleFile = useCallback((file: File) => {
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setStage("preview");
    setCommitError(null);
  }, []);

  async function runOcr() {
    if (!imageFile) return;
    setStage("running");
    setProgress(0);
    setStatusText("Preparing OCR...");

    try {
      const Tesseract = (await import("tesseract.js")).default;
      const result = await Tesseract.recognize(imageFile, "eng", {
        logger: (m: { status: string; progress: number }) => {
          if (m.status === "recognizing text") {
            setStatusText("Recognizing...");
            setProgress(Math.round(m.progress * 100));
          } else {
            setStatusText(m.status);
          }
        },
      });

      const { rows: parsed, errors } = parseOcrText(result.data.text);

      if (parsed.length === 0) {
        setStage("error");
        setParseErrors(["Tidak ada hasil terdeteksi dari screenshot. Coba upload ulang dengan gambar lebih jelas."]);
        return;
      }

      setRows(parsed.map((r) => ({ ...r, teamId: guessTeamId(r.teamName, teamOptions) })));
      setParseErrors(errors.map((e) => e.message));
      setStage("review");
    } catch (err) {
      setStage("error");
      setParseErrors([err instanceof Error ? err.message : "OCR gagal diproses."]);
    }
  }

  function updateRow(rowId: string, patch: Partial<ReviewRow>) {
    setRows((prev) => prev.map((r) => (r._rowId === rowId ? { ...r, ...patch } : r)));
  }

  function deleteRow(rowId: string) {
    setRows((prev) => prev.filter((r) => r._rowId !== rowId));
  }

  function addRow() {
    setRows((prev) => [
      ...prev,
      { _rowId: crypto.randomUUID(), rank: prev.length + 1, teamName: "", kills: 0, teamId: "" },
    ]);
  }

  async function handleCommit() {
    setStage("committing");
    setCommitError(null);
    const res = await commitMatchResult(
      matchId,
      rows.map(({ _rowId, ...r }) => r)
    );
    if (res.error) {
      setCommitError(res.error);
      setStage("review");
      return;
    }
    setStage("done");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {outOfCredits && stage !== "done" && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-400">
          Credit kamu habis. Menyimpan hasil match butuh 1 credit — top up dulu di halaman{" "}
          <a href="/billing" className="underline">Billing</a> sebelum upload screenshot.
        </div>
      )}

      {stage === "idle" && !outOfCredits && (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border)] p-10 text-center text-[var(--muted)] hover:border-[var(--accent)]">
          <span className="mb-1 text-sm font-medium">Upload Screenshot Hasil Match</span>
          <span className="text-xs">JPG, JPEG, atau PNG</span>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </label>
      )}

      {imagePreview && (stage === "preview" || stage === "running") && (
        <div className="space-y-3">
          <img
            src={imagePreview}
            alt="Preview screenshot hasil match"
            className="max-h-96 w-full rounded-lg border border-[var(--border)] object-contain"
          />
          {stage === "preview" && (
            <button
              type="button"
              onClick={runOcr}
              className="w-full rounded-lg bg-[var(--accent)] py-2.5 font-medium text-[var(--accent-foreground)]"
            >
              Jalankan OCR
            </button>
          )}
          {stage === "running" && <OcrProgress status={statusText} progress={progress} />}
        </div>
      )}

      {stage === "error" && (
        <div className="space-y-3">
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-400">
            {parseErrors.map((e, i) => (
              <p key={i}>{e}</p>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setStage("idle")}
            className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm"
          >
            Upload Ulang
          </button>
        </div>
      )}

      {(stage === "review" || stage === "committing") && (
        <div className="space-y-3">
          {parseErrors.length > 0 && (
            <div className="rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-3 text-xs text-yellow-400">
              {parseErrors.map((e, i) => (
                <p key={i}>⚠ {e}</p>
              ))}
            </div>
          )}
          <OcrReviewTable
            rows={rows}
            teamOptions={teamOptions}
            onChange={updateRow}
            onDelete={deleteRow}
            onAddRow={addRow}
          />
          {commitError && <p className="text-sm text-red-400">{commitError}</p>}
          <p className="text-xs text-[var(--muted)]">
            {unlimited
              ? "Plan kamu unlimited — commit ini tidak memotong credit."
              : `Commit akan memotong 1 credit dari saldo kamu (sisa saat ini: ${userCredits}). Scan ulang di atas gratis, tidak dihitung.`}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStage("preview")}
              className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm"
            >
              OCR Ulang
            </button>
            <button
              type="button"
              disabled={stage === "committing"}
              onClick={handleCommit}
              className="flex-1 rounded-lg bg-[var(--accent)] py-2.5 font-medium text-[var(--accent-foreground)] disabled:opacity-50"
            >
              {stage === "committing" ? "Menyimpan..." : "Commit Hasil"}
            </button>
          </div>
        </div>
      )}

      {stage === "done" && (
        <div className="rounded-lg border border-green-500/40 bg-green-500/10 p-4 text-sm text-green-400">
          Hasil match berhasil disimpan dan leaderboard telah diperbarui.
        </div>
      )}
    </div>
  );
}

function guessTeamId(ocrName: string, teams: { id: string; name: string }[]): string {
  const normalized = ocrName.trim().toUpperCase();
  const exact = teams.find((t) => t.name.trim().toUpperCase() === normalized);
  if (exact) return exact.id;
  const partial = teams.find(
    (t) =>
      normalized.includes(t.name.trim().toUpperCase()) ||
      t.name.trim().toUpperCase().includes(normalized)
  );
  return partial?.id ?? "";
}
