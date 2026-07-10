"use client";

import type { Report } from "@/lib/types";
import { countTasks, formatDateTime, formatWeekRange } from "@/lib/date";
import { Card, CardBody } from "@/components/ui/Card";
import { DraftBadge, StatusBadge, Badge } from "@/components/ui/Badge";

interface ReportCardProps {
  report: Report;
  /** Show the author name (used on the manager's team view). */
  showAuthor?: boolean;
  actions?: React.ReactNode;
}

export function ReportCard({ report, showAuthor = false, actions }: ReportCardProps) {
  return (
    <Card>
      <CardBody>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                {formatWeekRange(report.weekStart.slice(0, 10), report.weekEnd.slice(0, 10))}
              </h3>
              {report.status === "DRAFT" ? <DraftBadge /> : <StatusBadge status={report.submissionStatus} />}
              <Badge tone="indigo">
                <span
                  className="mr-1 inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: report.project.color }}
                />
                {report.project.name}
              </Badge>
            </div>
            {showAuthor && <p className="mt-1 text-xs font-medium text-slate-600">{report.user.name}</p>}
            {report.submittedAt && (
              <p className="mt-0.5 text-[11px] text-slate-400">
                Submitted {formatDateTime(report.submittedAt)}
              </p>
            )}
          </div>
          {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <ReportSection title={`Tasks completed (${countTasks(report.tasksCompleted)})`} text={report.tasksCompleted} />
          <ReportSection title={`Planned next week (${countTasks(report.tasksPlanned)})`} text={report.tasksPlanned} />
        </div>

        {report.blockers && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-700">Blockers</p>
            <p className="mt-1 whitespace-pre-line text-xs text-amber-900">{report.blockers}</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
          {report.hoursWorked != null && (
            <span className="font-medium">{report.hoursWorked}h worked</span>
          )}
          {report.notes && <span className="max-w-full truncate">Notes: {report.notes}</span>}
        </div>
      </CardBody>
    </Card>
  );
}

function ReportSection({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{title}</p>
      <ul className="mt-1.5 space-y-1">
        {text
          .split(/\r?\n/)
          .filter((line) => line.trim())
          .map((line, i) => (
            <li key={i} className="flex gap-2 text-xs text-slate-700">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-300" />
              {line}
            </li>
          ))}
      </ul>
    </div>
  );
}
