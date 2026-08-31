import Link from "next/link";
import TournamentStatus from "./TournamentStatus";

export default function TournamentCard({
  id,
  title,
  status,
  teamCount,
  matchCount,
  href,
}: {
  id: string;
  title: string;
  status: "draft" | "upcoming" | "live" | "finished" | "archived";
  teamCount: number;
  matchCount: number;
  href?: string;
}) {
  return (
    <Link
      href={href ?? `/tournaments/${id}`}
      className="block rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--accent)]"
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-semibold">{title}</h3>
        <TournamentStatus status={status} />
      </div>
      <p className="text-sm text-[var(--muted)]">
        {teamCount} teams · {matchCount} matches
      </p>
    </Link>
  );
}
