import type { OcrRow } from "../scoring";

export type ParsedRow = OcrRow & { _rowId: string };

export type ParseError = {
  rowIndex: number;
  message: string;
};

export type ParseResult = {
  rows: ParsedRow[];
  errors: ParseError[];
};

/**
 * Very tolerant line-based parser for Free Fire result screenshots.
 * Expected raw OCR line shapes (order/spacing varies a lot by device):
 *   "1  TEAM ALPHA  12"
 *   "#1 TEAM ALPHA 12 KILLS"
 *   "01. TEAM ALPHA - 12"
 * Strategy: find leading rank number, trailing kill number, middle = team name.
 */
export function parseOcrText(raw: string): ParseResult {
  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const rows: ParsedRow[] = [];
  const errors: ParseError[] = [];

  lines.forEach((line, idx) => {
    const cleaned = line.replace(/[#.]/g, " ").replace(/\s+/g, " ").trim();

    // leading rank
    const rankMatch = cleaned.match(/^(\d{1,2})\s+(.*)$/);
    if (!rankMatch) {
      errors.push({ rowIndex: idx, message: `Tidak menemukan rank pada baris: "${line}"` });
      return;
    }

    const rank = parseInt(rankMatch[1], 10);
    let rest = rankMatch[2];

    // trailing kills (last integer in the line, optionally followed by "KILL(S)")
    const killsMatch = rest.match(/(\d{1,3})\s*(KILLS?)?\s*$/i);
    if (!killsMatch) {
      errors.push({ rowIndex: idx, message: `Tidak menemukan jumlah kills pada baris: "${line}"` });
      return;
    }

    const kills = parseInt(killsMatch[1], 10);
    const teamName = rest.slice(0, killsMatch.index).replace(/[-–—]/g, " ").trim();

    if (!teamName) {
      errors.push({ rowIndex: idx, message: `Nama team kosong pada baris: "${line}"` });
      return;
    }
    if (rank <= 0) {
      errors.push({ rowIndex: idx, message: `Rank tidak valid (<=0) pada baris: "${line}"` });
      return;
    }
    if (kills < 0) {
      errors.push({ rowIndex: idx, message: `Kills tidak valid (negatif) pada baris: "${line}"` });
      return;
    }

    rows.push({
      _rowId: crypto.randomUUID(),
      rank,
      teamName: teamName.toUpperCase(),
      kills,
    });
  });

  // duplicate rank check
  const rankCounts = new Map<number, number>();
  rows.forEach((r) => rankCounts.set(r.rank, (rankCounts.get(r.rank) ?? 0) + 1));
  rankCounts.forEach((count, rank) => {
    if (count > 1) {
      errors.push({ rowIndex: -1, message: `Rank ${rank} duplikat, ditemukan ${count}x.` });
    }
  });

  rows.sort((a, b) => a.rank - b.rank);

  return { rows, errors };
}
