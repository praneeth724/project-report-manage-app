"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Report } from "@/lib/types";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { ReportCard } from "@/components/reports/ReportCard";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/EmptyState";

export default function MyReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[] | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(() => {
    api<Report[]>("/reports/my")
      .then(setReports)
      .catch(() => setReports([]));
  }, []);

  useEffect(load, [load]);

  async function submit(id: number) {
    setBusyId(id);
    try {
      await api(`/reports/${id}/submit`, { method: "POST" });
      load();
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this report? This cannot be undone.")) return;
    setBusyId(id);
    try {
      await api(`/reports/${id}`, { method: "DELETE" });
      load();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="My Weekly Reports"
        subtitle="Your report history, organized by week."
        action={
          <Link href="/reports/new">
            <Button>+ New report</Button>
          </Link>
        }
      />

      {reports === null ? (
        <PageLoader />
      ) : reports.length === 0 ? (
        <EmptyState
          title="No reports yet"
          description="Create your first weekly report so your manager can see what you've been working on."
          action={
            <Link href="/reports/new">
              <Button>Create report</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              actions={
                <>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => router.push(`/reports/${report.id}/edit`)}
                  >
                    Edit
                  </Button>
                  {report.status === "DRAFT" && (
                    <Button size="sm" loading={busyId === report.id} onClick={() => submit(report.id)}>
                      Submit
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busyId === report.id}
                    onClick={() => remove(report.id)}
                  >
                    Delete
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}
    </AppShell>
  );
}
