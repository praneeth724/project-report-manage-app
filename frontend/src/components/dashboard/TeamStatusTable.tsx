"use client";

import type { TeamStatusRow } from "@/lib/types";
import { countTasks } from "@/lib/date";
import { StatusBadge } from "@/components/ui/Badge";

/** Per-member submission status (submitted / pending / late) for the selected week. */
export function TeamStatusTable({ rows }: { rows: TeamStatusRow[] }) {
  if (rows.length === 0) {
    return <p className="py-10 text-center text-xs text-slate-400">No team members yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
            <th className="py-2 pr-4 font-medium">Member</th>
            <th className="py-2 pr-4 font-medium">Status</th>
            <th className="py-2 pr-4 font-medium">Project</th>
            <th className="py-2 pr-4 font-medium">Tasks done</th>
            <th className="py-2 font-medium">Hours</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.user.id} className="border-b border-slate-50 last:border-0">
              <td className="py-2.5 pr-4">
                <p className="font-medium text-slate-800">{row.user.name}</p>
                <p className="text-[11px] text-slate-400">{row.user.email}</p>
              </td>
              <td className="py-2.5 pr-4">
                <StatusBadge status={row.status} />
              </td>
              <td className="py-2.5 pr-4 text-slate-600">
                {row.report?.status === "SUBMITTED" ? row.report.project.name : "-"}
              </td>
              <td className="py-2.5 pr-4 text-slate-600">
                {row.report?.status === "SUBMITTED" ? countTasks(row.report.tasksCompleted) : "-"}
              </td>
              <td className="py-2.5 text-slate-600">
                {row.report?.status === "SUBMITTED" && row.report.hoursWorked != null
                  ? `${row.report.hoursWorked}h`
                  : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
