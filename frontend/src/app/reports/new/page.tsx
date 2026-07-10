"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Project } from "@/lib/types";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { ReportForm } from "@/components/reports/ReportForm";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NewReportPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[] | null>(null);

  useEffect(() => {
    api<Project[]>("/projects").then(setProjects).catch(() => setProjects([]));
  }, []);

  return (
    <AppShell>
      <PageHeader
        title="New Weekly Report"
        subtitle="The report structure is fixed for everyone so reports stay comparable across the team."
      />
      {projects === null ? (
        <PageLoader />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects available"
          description="A manager needs to create at least one project before reports can be tagged."
        />
      ) : (
        <div className="max-w-3xl">
          <ReportForm projects={projects} onSaved={() => router.push("/reports")} />
        </div>
      )}
    </AppShell>
  );
}
