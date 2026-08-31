"use client";

export default function OcrProgress({
  status,
  progress,
}: {
  status: string;
  progress: number; // 0-100
}) {
  return (
    <div className="w-full space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-[var(--muted)]">{status}</span>
        <span className="font-mono">{progress}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all duration-200"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
