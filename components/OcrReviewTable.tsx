"use client";

import type { ParsedRow } from "@/lib/ocr/parser";

export type ReviewRow = ParsedRow & { teamId: string };

export default function OcrReviewTable({
  rows,
  teamOptions,
  onChange,
  onDelete,
  onAddRow,
}: {
  rows: ReviewRow[];
  teamOptions: { id: string; name: string }[];
  onChange: (rowId: string, patch: Partial<ReviewRow>) => void;
  onDelete: (rowId: string) => void;
  onAddRow: () => void;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--surface)] text-left text-[var(--muted)]">
            <th className="px-3 py-2 font-medium">Rank</th>
            <th className="px-3 py-2 font-medium">Team</th>
            <th className="px-3 py-2 font-medium">Assign ke Team Terdaftar</th>
            <th className="px-3 py-2 text-right font-medium">Kills</th>
            <th className="px-3 py-2" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._rowId} className="border-b border-[var(--border)] last:border-0">
              <td className="px-3 py-2">
                <input
                  type="number"
                  min={1}
                  value={row.rank}
                  onChange={(e) => onChange(row._rowId, { rank: Number(e.target.value) })}
                  className="w-16 rounded border border-[var(--border)] bg-transparent px-2 py-1"
                />
              </td>
              <td className="px-3 py-2">
                <input
                  type="text"
                  value={row.teamName}
                  onChange={(e) => onChange(row._rowId, { teamName: e.target.value })}
                  className="w-full min-w-[140px] rounded border border-[var(--border)] bg-transparent px-2 py-1"
                />
              </td>
              <td className="px-3 py-2">
                <select
                  value={row.teamId}
                  onChange={(e) => onChange(row._rowId, { teamId: e.target.value })}
                  className="w-full min-w-[160px] rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1"
                >
                  <option value="">— pilih team —</option>
                  {teamOptions.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-3 py-2 text-right">
                <input
                  type="number"
                  min={0}
                  value={row.kills}
                  onChange={(e) => onChange(row._rowId, { kills: Number(e.target.value) })}
                  className="w-16 rounded border border-[var(--border)] bg-transparent px-2 py-1 text-right"
                />
              </td>
              <td className="px-3 py-2">
                <button
                  type="button"
                  onClick={() => onDelete(row._rowId)}
                  className="text-[var(--muted)] hover:text-red-500"
                  aria-label={`Hapus baris rank ${row.rank}`}
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="border-t border-[var(--border)] p-2">
        <button
          type="button"
          onClick={onAddRow}
          className="rounded border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          + Tambah Baris
        </button>
      </div>
    </div>
  );
}
