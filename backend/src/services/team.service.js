import prisma from '../config/prisma.js';
import {
  parseDateOnly,
  startOfWeek,
  endOfWeek,
  addDays,
  toDateOnly,
  computeSubmissionStatus,
  countLines,
} from '../utils/week.js';
import { withSubmissionStatus } from './report.service.js';

const includeRelations = {
  project: { select: { id: true, name: true, color: true } },
  user: { select: { id: true, name: true, email: true } },
};

/**
 * Team-wide report listing for managers with filters:
 * week (exact week), from/to (date range), userId, projectId, status.
 */
export async function listTeamReports(filters) {
  const where = {};

  if (filters.week) {
    where.weekStart = startOfWeek(parseDateOnly(filters.week));
  } else {
    if (filters.from) where.weekStart = { gte: parseDateOnly(filters.from) };
    if (filters.to) {
      where.weekStart = { ...(where.weekStart || {}), lte: parseDateOnly(filters.to) };
    }
  }
  if (filters.userId) where.userId = filters.userId;
  if (filters.projectId) where.projectId = filters.projectId;
  if (filters.status) where.status = filters.status;

  const reports = await prisma.report.findMany({
    where,
    include: includeRelations,
    orderBy: [{ weekStart: 'desc' }, { userId: 'asc' }],
  });
  return reports.map(withSubmissionStatus);
}

/**
 * Submission status (SUBMITTED / PENDING / LATE) per team member for one week.
 * Includes every MEMBER user, even those without a report.
 */
export async function teamStatusForWeek(weekStr) {
  const weekStart = weekStr ? startOfWeek(parseDateOnly(weekStr)) : startOfWeek(new Date());
  const weekEnd = endOfWeek(weekStart);

  const [members, reports] = await Promise.all([
    prisma.user.findMany({
      where: { role: 'MEMBER' },
      select: { id: true, name: true, email: true },
      orderBy: { name: 'asc' },
    }),
    prisma.report.findMany({ where: { weekStart }, include: includeRelations }),
  ]);

  const byUser = new Map(reports.map((r) => [r.userId, r]));

  const rows = members.map((member) => {
    const report = byUser.get(member.id) || null;
    return {
      user: member,
      status: computeSubmissionStatus(report, weekStart),
      report: report ? withSubmissionStatus(report) : null,
    };
  });

  return {
    weekStart: toDateOnly(weekStart),
    weekEnd: toDateOnly(weekEnd),
    rows,
  };
}

/**
 * Dashboard overview for a given week: summary metrics, status per member,
 * workload by project and a recent-activity feed.
 */
export async function dashboardOverview(weekStr) {
  const status = await teamStatusForWeek(weekStr);
  const weekStart = parseDateOnly(status.weekStart);

  const weekReports = status.rows.map((r) => r.report).filter(Boolean);
  const submitted = status.rows.filter((r) => r.status !== 'PENDING' && r.report?.status === 'SUBMITTED');
  const totalMembers = status.rows.length;

  const openBlockers = weekReports.filter(
    (r) => r.blockers && r.blockers.trim().length > 0
  ).length;

  // Workload / task distribution by project (last 4 weeks incl. selected week)
  const rangeStart = addDays(weekStart, -21);
  const recentReports = await prisma.report.findMany({
    where: { weekStart: { gte: rangeStart, lte: weekStart }, status: 'SUBMITTED' },
    include: includeRelations,
  });

  const byProject = new Map();
  for (const report of recentReports) {
    const key = report.project.id;
    const entry = byProject.get(key) || {
      project: report.project,
      reports: 0,
      tasksCompleted: 0,
      hours: 0,
    };
    entry.reports += 1;
    entry.tasksCompleted += countLines(report.tasksCompleted);
    entry.hours += report.hoursWorked || 0;
    byProject.set(key, entry);
  }

  const activity = await prisma.report.findMany({
    where: { status: 'SUBMITTED' },
    include: includeRelations,
    orderBy: { submittedAt: 'desc' },
    take: 8,
  });

  return {
    weekStart: status.weekStart,
    weekEnd: status.weekEnd,
    metrics: {
      totalMembers,
      submittedThisWeek: submitted.length,
      complianceRate: totalMembers ? Math.round((submitted.length / totalMembers) * 100) : 0,
      openBlockers,
    },
    statusByMember: status.rows,
    workloadByProject: [...byProject.values()].sort((a, b) => b.tasksCompleted - a.tasksCompleted),
    activity: activity.map(withSubmissionStatus),
  };
}

/** Tasks-completed trend (team-wide) across the last N weeks. */
export async function tasksTrend(weeks) {
  const thisWeek = startOfWeek(new Date());
  const rangeStart = addDays(thisWeek, -7 * (weeks - 1));

  const reports = await prisma.report.findMany({
    where: { weekStart: { gte: rangeStart }, status: 'SUBMITTED' },
    select: { weekStart: true, tasksCompleted: true, hoursWorked: true },
  });

  const byWeek = new Map();
  for (let i = 0; i < weeks; i++) {
    byWeek.set(toDateOnly(addDays(rangeStart, 7 * i)), {
      week: toDateOnly(addDays(rangeStart, 7 * i)),
      tasksCompleted: 0,
      hours: 0,
      reports: 0,
    });
  }

  for (const report of reports) {
    const key = toDateOnly(report.weekStart);
    const entry = byWeek.get(key);
    if (!entry) continue;
    entry.tasksCompleted += countLines(report.tasksCompleted);
    entry.hours += report.hoursWorked || 0;
    entry.reports += 1;
  }

  return [...byWeek.values()];
}
