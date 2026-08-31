export type PointSystem = {
  placement: Record<string, number>; // { "1": 12, "2": 9, ... }
  killPoint: number;
};

export type OcrRow = {
  rank: number;
  teamName: string;
  kills: number;
};

export type ScoredRow = OcrRow & {
  placementPoints: number;
  killPoints: number;
  totalPoints: number;
};

/**
 * Calculates placement + kill + total points for a single row.
 * Ranks beyond the configured placement table score 0 placement points
 * (still earns kill points).
 */
export function scoreRow(row: OcrRow, pointSystem: PointSystem): ScoredRow {
  const placementPoints = pointSystem.placement[String(row.rank)] ?? 0;
  const killPoints = row.kills * pointSystem.killPoint;
  return {
    ...row,
    placementPoints,
    killPoints,
    totalPoints: placementPoints + killPoints,
  };
}

export function scoreRows(rows: OcrRow[], pointSystem: PointSystem): ScoredRow[] {
  return rows.map((r) => scoreRow(r, pointSystem));
}

export type LeaderboardEntry = {
  teamId: string;
  teamName: string;
  booyah: number; // count of rank === 1 finishes
  totalKills: number;
  totalPoints: number;
};

/**
 * Aggregates match_results across all matches into a tournament leaderboard.
 * Sort order per PRD section 19:
 * 1. Total Points DESC
 * 2. Booyah DESC
 * 3. Total Kills DESC
 * 4. Team Name ASC
 */
export function buildLeaderboard(
  results: {
    teamId: string;
    teamName: string;
    rank: number;
    kills: number;
    totalPoints: number;
  }[]
): LeaderboardEntry[] {
  const byTeam = new Map<string, LeaderboardEntry>();

  for (const r of results) {
    const existing = byTeam.get(r.teamId) ?? {
      teamId: r.teamId,
      teamName: r.teamName,
      booyah: 0,
      totalKills: 0,
      totalPoints: 0,
    };
    existing.booyah += r.rank === 1 ? 1 : 0;
    existing.totalKills += r.kills;
    existing.totalPoints += r.totalPoints;
    byTeam.set(r.teamId, existing);
  }

  return Array.from(byTeam.values()).sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.booyah !== a.booyah) return b.booyah - a.booyah;
    if (b.totalKills !== a.totalKills) return b.totalKills - a.totalKills;
    return a.teamName.localeCompare(b.teamName);
  });
}
