"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { currentWeekStart } from "@/lib/date";
import type { DashboardOverview, Project, Report, TrendPoint, User } from "@/lib/types";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { Select, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { WeekPicker } from "@/components/reports/WeekPicker";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { TrendChart } from "@/components/dashboard/TrendChart";
import { StatusChart } from "@/components/dashboard/StatusChart";
import { ProjectChart } from "@/components/dashboard/ProjectChart";
import { TeamStatusTable } from "@/components/dashboard/TeamStatusTable";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { ReportCard } from "@/components/reports/ReportCard";
import { ChatWidget } from "@/components/assistant/ChatWidget";

interface Filters {
  userId: string;
  projectId: string;
  from: string;
  to: string;
}

const emptyFilters: Filters = { userId: "", projectId: "", from: "", to: "" };

export default function DashboardPage() {
  const [week, setWeek] = useState(currentWeekStart());
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  // Report browser (filters section)
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [useDateRange, setUseDateRange] = useState(false);
  const [reports, setReports] = useState<Report[] | null>(null);

  useEffect(() => {
    api<DashboardOverview>(`/team/dashboard/overview?week=${week}`).then(setOverview).catch(() => null);
  }, [week]);

  useEffect(() => {
    api<TrendPoint[]>("/team/dashboard/trend?weeks=8").then(setTrend).catch(() => null);
    api<User[]>("/users").then(setUsers).catch(() => null);
    api<Project[]>("/projects").then(setProjects).catch(() => null);
  }, []);

  const reportsQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (useDateRange) {
      if (filters.from) params.set("from", filters.from);
      if (filters.to) params.set("to", filters.to);
    } else {
      params.set("week", week);
    }
    if (filters.userId) params.set("userId", filters.userId);
    if (filters.projectId) params.set("projectId", filters.projectId);
    params.set("status", "SUBMITTED");
    return params.toString();
  }, [filters, week, useDateRange]);

  useEffect(() => {
    setReports(null);
    api<Report[]>(`/team/reports?${reportsQuery}`).then(setReports).catch(() => setReports([]));
  }, [reportsQuery]);

  if (!overview) {
    return (
      <AppShell>
        <PageLoader />
      </AppShell>
    );
  }

  const { metrics } = overview;

  return (
    <AppShell>
      <PageHeader
        title="Team Dashboard"
        subtitle="Consolidated view of the whole team's weekly reports."
        action={<WeekPicker weekStart={week} onChange={setWeek} />}
      />

      {/* Summary metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Reports submitted this week"
          value={`${metrics.submittedThisWeek}/${metrics.totalMembers}`}
          sub="Team members with a submitted report"
        />
        <MetricCard
          label="Submission compliance"
          value={`${metrics.complianceRate}%`}
          sub="Submitted vs pending"
        />
        <MetricCard
          label="Open blockers"
          value={metrics.openBlockers}
          sub="Reported this week"
          tone={metrics.openBlockers > 0 ? "warn" : "default"}
        />
        <MetricCard label="Team members" value={metrics.totalMembers} sub="Active members" />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Tasks completed trend" subtitle="Team-wide, last 8 weeks" />
          <CardBody>
            <TrendChart data={trend} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Submission status" subtitle={`Week of ${overview.weekStart}`} />
          <CardBody>
            <StatusChart rows={overview.statusByMember} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Workload by project" subtitle="Tasks completed, last 4 weeks" />
          <CardBody>
            <ProjectChart data={overview.workloadByProject} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Recent activity" subtitle="Latest submitted reports" />
          <CardBody>
            <ActivityFeed reports={overview.activity} />
          </CardBody>
        </Card>
      </div>

      {/* Per-member status */}
      <div className="mt-6">
        <Card>
          <CardHeader
            title="Submission status by member"
            subtitle={`Week of ${overview.weekStart} to ${overview.weekEnd}`}
          />
          <CardBody>
            <TeamStatusTable rows={overview.statusByMember} />
          </CardBody>
        </Card>
      </div>

      {/* Report browser with filters */}
      <div className="mt-6">
        <Card>
          <CardHeader
            title="Team reports"
            subtitle="Filter by member, project, week or date range"
            action={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setUseDateRange((v) => !v);
                  setFilters(emptyFilters);
                }}
              >
                {useDateRange ? "Filter by week" : "Filter by date range"}
              </Button>
            }
          />
          <CardBody>
            <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Select
                label="Team member"
                value={filters.userId}
                onChange={(e) => setFilters({ ...filters, userId: e.target.value })}
              >
                <option value="">All members</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </Select>
              <Select
                label="Project / category"
                value={filters.projectId}
                onChange={(e) => setFilters({ ...filters, projectId: e.target.value })}
              >
                <option value="">All projects</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
              {useDateRange && (
                <>
                  <Input
                    label="From (week starting)"
                    type="date"
                    value={filters.from}
                    onChange={(e) => setFilters({ ...filters, from: e.target.value })}
                  />
                  <Input
                    label="To (week starting)"
                    type="date"
                    value={filters.to}
                    onChange={(e) => setFilters({ ...filters, to: e.target.value })}
                  />
                </>
              )}
            </div>

            {reports === null ? (
              <PageLoader />
            ) : reports.length === 0 ? (
              <EmptyState
                title="No reports match these filters"
                description="Try a different week, member or project."
              />
            ) : (
              <div className="space-y-4">
                {reports.map((report) => (
                  <ReportCard key={report.id} report={report} showAuthor />
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <ChatWidget />
    </AppShell>
  );
}
