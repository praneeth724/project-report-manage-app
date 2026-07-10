"use client";

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import type { TeamStatusRow } from "@/lib/types";

const COLORS: Record<string, string> = {
  Submitted: "#10b981",
  Pending: "#f59e0b",
  Late: "#f43f5e",
};

/** Submission status distribution for the selected week. */
export function StatusChart({ rows }: { rows: TeamStatusRow[] }) {
  const counts = { Submitted: 0, Pending: 0, Late: 0 };
  for (const row of rows) {
    if (row.status === "SUBMITTED") counts.Submitted++;
    else if (row.status === "PENDING") counts.Pending++;
    else counts.Late++;
  }

  const data = Object.entries(counts)
    .filter(([, value]) => value > 0)
    .map(([name, value]) => ({ name, value }));

  if (data.length === 0) {
    return <p className="py-16 text-center text-xs text-slate-400">No team members yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={COLORS[entry.name]} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
