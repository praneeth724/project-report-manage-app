"use client";

import type { Report } from "@/lib/types";
import { countTasks, formatDateTime } from "@/lib/date";

/** Recent submitted reports across the team. */
export function ActivityFeed({ reports }: { reports: Report[] }) {
  if (reports.length === 0) {
    return <p className="py-10 text-center text-xs text-slate-400">No activity yet.</p>;
  }

  return (
    <ul className="space-y-3">
      {reports.map((report) => (
        <li key={report.id} className="flex items-start gap-3">
          <span
            className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
            style={{ backgroundColor: report.project.color }}
          >
            {report.user.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-xs text-slate-700">
              <span className="font-semibold">{report.user.name}</span> submitted a report for{" "}
              <span className="font-medium">{report.project.name}</span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {countTasks(report.tasksCompleted)} tasks completed
              {report.submittedAt ? ` - ${formatDateTime(report.submittedAt)}` : ""}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
