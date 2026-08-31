"use client";

import { useRef, useState } from "react";
import type { LeaderboardEntry } from "@/lib/scoring";

export default function Leaderboard({
  tournamentTitle,
  entries,
}: {
  tournamentTitle: string;
  entries: LeaderboardEntry[];
}) {
  const exportRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    if (!exportRef.current) return;
    setExporting(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(exportRef.current, {
        backgroundColor: getComputedStyle(document.documentElement).getPropertyValue("--background") || "#000000",
        scale: 2,
      });
      const link = document.createElement("a");
      link.download = "rankify-leaderboard.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Leaderboard</h2>
        <button
          type="button"
          onClick={handleExport}
          disabled={exporting || entries.length === 0}
          className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm hover:border-[var(--accent)] disabled:opacity-50"
        >
          {exporting ? "Mengekspor..." : "Export PNG"}
        </button>
      </div>

      <div ref={exportRef} className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
        <p className="mb-3 text-sm text-[var(--muted)]">{tournamentTitle}</p>
        {entries.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--muted)]">
            No match results yet. Results will appear here after the organizer submits a match.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-left text-[var(--muted)]">
                <th className="py-2 pr-2 font-medium">#</th>
                <th className="py-2 pr-2 font-medium">Team</th>
                <th className="py-2 pr-2 text-right font-medium">Booyah</th>
                <th className="py-2 pr-2 text-right font-medium">Kills</th>
                <th className="py-2 text-right font-medium">Points</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, i) => (
                <LeaderboardRow key={entry.teamId} rank={i + 1} entry={entry} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function LeaderboardRow({ rank, entry }: { rank: number; entry: LeaderboardEntry }) {
  return (
    <tr className="border-b border-[var(--border)] last:border-0">
      <td className="py-2 pr-2 font-mono text-[var(--muted)]">{rank}</td>
      <td className="py-2 pr-2 font-medium">{entry.teamName}</td>
      <td className="py-2 pr-2 text-right text-[var(--accent)]">{entry.booyah}</td>
      <td className="py-2 pr-2 text-right">{entry.totalKills}</td>
      <td className="py-2 text-right font-semibold">{entry.totalPoints}</td>
    </tr>
  );
}
