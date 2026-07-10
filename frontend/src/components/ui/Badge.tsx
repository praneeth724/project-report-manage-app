import type { SubmissionStatus } from "@/lib/types";

type Tone = "green" | "amber" | "red" | "slate" | "indigo";

const tones: Record<Tone, string> = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
  red: "bg-rose-50 text-rose-700 ring-rose-600/20",
  slate: "bg-slate-100 text-slate-600 ring-slate-500/20",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
};

export function Badge({ tone = "slate", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

const statusConfig: Record<SubmissionStatus, { tone: Tone; label: string }> = {
  SUBMITTED: { tone: "green", label: "Submitted" },
  PENDING: { tone: "amber", label: "Pending" },
  LATE: { tone: "red", label: "Late" },
};

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  const { tone, label } = statusConfig[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function DraftBadge() {
  return <Badge tone="slate">Draft</Badge>;
}
