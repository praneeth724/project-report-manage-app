"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { currentWeekStart } from "@/lib/date";
import type { Project, Report } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { WeekPicker } from "./WeekPicker";
import { Card, CardBody } from "@/components/ui/Card";

interface ReportFormProps {
  projects: Project[];
  /** When set, the form edits an existing report instead of creating one. */
  report?: Report;
  onSaved: (report: Report, submitted: boolean) => void;
}

/**
 * The fixed weekly report structure - identical fields, in the same order,
 * for every team member (per the assignment requirements).
 */
export function ReportForm({ projects, report, onSaved }: ReportFormProps) {
  const [form, setForm] = useState({
    weekStart: report?.weekStart.slice(0, 10) ?? currentWeekStart(),
    projectId: report?.projectId ?? projects[0]?.id ?? 0,
    tasksCompleted: report?.tasksCompleted ?? "",
    tasksPlanned: report?.tasksPlanned ?? "",
    blockers: report?.blockers ?? "",
    hoursWorked: report?.hoursWorked?.toString() ?? "",
    notes: report?.notes ?? "",
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<"draft" | "submit" | null>(null);

  async function save(submit: boolean) {
    setError("");
    setFieldErrors({});
    setSaving(submit ? "submit" : "draft");

    const body = {
      weekStart: form.weekStart,
      projectId: Number(form.projectId),
      tasksCompleted: form.tasksCompleted,
      tasksPlanned: form.tasksPlanned,
      blockers: form.blockers,
      notes: form.notes,
      ...(form.hoursWorked !== "" ? { hoursWorked: Number(form.hoursWorked) } : {}),
    };

    try {
      let saved: Report;
      if (report) {
        saved = await api<Report>(`/reports/${report.id}`, { method: "PUT", body });
      } else {
        saved = await api<Report>("/reports", { method: "POST", body });
      }
      if (submit && saved.status !== "SUBMITTED") {
        saved = await api<Report>(`/reports/${saved.id}/submit`, { method: "POST" });
      }
      onSaved(saved, submit);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.details) {
          setFieldErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
        }
      } else {
        setError("Unable to save the report.");
      }
      setSaving(null);
    }
  }

  return (
    <Card>
      <CardBody className="space-y-5">
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}

        <div className="flex flex-wrap items-end gap-4">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-700">Week / date range</span>
            <WeekPicker
              weekStart={form.weekStart}
              onChange={(weekStart) => setForm({ ...form, weekStart })}
            />
          </div>
          <div className="min-w-[200px] flex-1">
            <Select
              label="Project / category"
              value={form.projectId}
              onChange={(e) => setForm({ ...form, projectId: Number(e.target.value) })}
              error={fieldErrors.projectId}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <Textarea
          label="Tasks completed"
          value={form.tasksCompleted}
          onChange={(e) => setForm({ ...form, tasksCompleted: e.target.value })}
          error={fieldErrors.tasksCompleted}
          hint="One task per line - the dashboard counts these for the trend chart."
          placeholder={"Implemented login page\nFixed checkout bug\nReviewed 3 PRs"}
          rows={5}
        />

        <Textarea
          label="Tasks planned for next week"
          value={form.tasksPlanned}
          onChange={(e) => setForm({ ...form, tasksPlanned: e.target.value })}
          error={fieldErrors.tasksPlanned}
          hint="One task per line."
          placeholder={"Finish payment integration\nStart writing tests"}
          rows={4}
        />

        <Textarea
          label="Blockers / challenges"
          value={form.blockers}
          onChange={(e) => setForm({ ...form, blockers: e.target.value })}
          error={fieldErrors.blockers}
          hint="Optional - anything slowing you down that the team should know about."
          rows={3}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Hours worked (optional)"
            type="number"
            min={0}
            max={168}
            step="0.5"
            value={form.hoursWorked}
            onChange={(e) => setForm({ ...form, hoursWorked: e.target.value })}
            error={fieldErrors.hoursWorked}
            placeholder="40"
          />
        </div>

        <Textarea
          label="Notes or links (optional)"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          error={fieldErrors.notes}
          placeholder="Demo recording: https://..."
          rows={2}
        />

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
          <Button variant="secondary" loading={saving === "draft"} disabled={saving !== null} onClick={() => save(false)}>
            {report?.status === "SUBMITTED" ? "Save changes" : "Save draft"}
          </Button>
          {report?.status !== "SUBMITTED" && (
            <Button loading={saving === "submit"} disabled={saving !== null} onClick={() => save(true)}>
              Submit report
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
