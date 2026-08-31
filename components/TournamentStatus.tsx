const LABELS: Record<string, string> = {
  draft: "Draft",
  upcoming: "Upcoming",
  live: "Live",
  finished: "Finished",
  archived: "Archived",
};

export default function TournamentStatus({ status }: { status: string }) {
  const isLive = status === "live";
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
        isLive
          ? "border-[var(--accent)] text-[var(--accent)]"
          : "border-[var(--border)] text-[var(--muted)]"
      }`}
    >
      {isLive && <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />}
      {LABELS[status] ?? status}
    </span>
  );
}
