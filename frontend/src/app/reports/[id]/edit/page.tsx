"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Project, Report } from "@/lib/types";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { ReportForm } from "@/components/reports/ReportForm";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/EmptyState";

export default function EditReportPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [report, setReport] = useState<Report | null>(null);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api<Report>(`/reports/${params.id}`), api<Project[]>("/projects")])
      .then(([r, p]) => {
        setReport(r);
        setProjects(p);
      })
      .catch((err) => setError(err.message ?? "Report not found"));
  }, [params.id]);

  return (
    <AppShell>
      <PageHeader title="Edit Weekly Report" subtitle="Update your report before or after submission." />
      {error ? (
        <EmptyState title="Could not load report" description={error} />
      ) : !report || !projects ? (
        <PageLoader />
      ) : (
        <div className="max-w-3xl">
          <ReportForm projects={projects} report={report} onSaved={() => router.push("/reports")} />
        </div>
      )}
    </AppShell>
  );
}
