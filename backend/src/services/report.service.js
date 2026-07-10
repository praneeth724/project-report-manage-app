import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import {
  parseDateOnly,
  startOfWeek,
  endOfWeek,
  computeSubmissionStatus,
} from '../utils/week.js';

const includeRelations = {
  project: { select: { id: true, name: true, color: true } },
  user: { select: { id: true, name: true, email: true } },
};

/** Adds the computed submission status (SUBMITTED / LATE / PENDING) to a report. */
export function withSubmissionStatus(report) {
  return {
    ...report,
    submissionStatus: computeSubmissionStatus(report, report.weekStart),
  };
}

function normalizeWeek(weekStartStr) {
  // Snap any date to the Monday of its week so the unique constraint is reliable.
  const weekStart = startOfWeek(parseDateOnly(weekStartStr));
  return { weekStart, weekEnd: endOfWeek(weekStart) };
}

function cleanOptional(value) {
  return value === '' ? null : value ?? null;
}

async function assertProjectExists(projectId) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw ApiError.badRequest('Selected project does not exist');
}

export async function createReport(userId, data) {
  const { weekStart, weekEnd } = normalizeWeek(data.weekStart);
  await assertProjectExists(data.projectId);

  const existing = await prisma.report.findUnique({
    where: { userId_weekStart: { userId, weekStart } },
  });
  if (existing) throw ApiError.conflict('You already have a report for this week');

  const report = await prisma.report.create({
    data: {
      userId,
      projectId: data.projectId,
      weekStart,
      weekEnd,
      tasksCompleted: data.tasksCompleted,
      tasksPlanned: data.tasksPlanned,
      blockers: cleanOptional(data.blockers),
      hoursWorked: data.hoursWorked ?? null,
      notes: cleanOptional(data.notes),
    },
    include: includeRelations,
  });
  return withSubmissionStatus(report);
}

export async function listMyReports(userId) {
  const reports = await prisma.report.findMany({
    where: { userId },
    include: includeRelations,
    orderBy: { weekStart: 'desc' },
  });
  return reports.map(withSubmissionStatus);
}

async function getOwnedReport(userId, reportId) {
  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: includeRelations,
  });
  if (!report) throw ApiError.notFound('Report not found');
  if (report.userId !== userId) throw ApiError.forbidden('This report belongs to another user');
  return report;
}

export async function getReport(user, reportId) {
  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: includeRelations,
  });
  if (!report) throw ApiError.notFound('Report not found');
  // Owners see their own reports; managers can open any report.
  if (report.userId !== user.id && user.role !== 'MANAGER') {
    throw ApiError.forbidden('This report belongs to another user');
  }
  return withSubmissionStatus(report);
}

export async function updateReport(userId, reportId, data) {
  await getOwnedReport(userId, reportId);

  const patch = {};
  if (data.weekStart) {
    const { weekStart, weekEnd } = normalizeWeek(data.weekStart);
    patch.weekStart = weekStart;
    patch.weekEnd = weekEnd;
  }
  if (data.projectId !== undefined) {
    await assertProjectExists(data.projectId);
    patch.projectId = data.projectId;
  }
  if (data.tasksCompleted !== undefined) patch.tasksCompleted = data.tasksCompleted;
  if (data.tasksPlanned !== undefined) patch.tasksPlanned = data.tasksPlanned;
  if (data.blockers !== undefined) patch.blockers = cleanOptional(data.blockers);
  if (data.hoursWorked !== undefined) patch.hoursWorked = data.hoursWorked;
  if (data.notes !== undefined) patch.notes = cleanOptional(data.notes);

  const report = await prisma.report.update({
    where: { id: reportId },
    data: patch,
    include: includeRelations,
  });
  return withSubmissionStatus(report);
}

export async function submitReport(userId, reportId) {
  const report = await getOwnedReport(userId, reportId);
  if (report.status === 'SUBMITTED') throw ApiError.conflict('Report is already submitted');

  const updated = await prisma.report.update({
    where: { id: reportId },
    data: { status: 'SUBMITTED', submittedAt: new Date() },
    include: includeRelations,
  });
  return withSubmissionStatus(updated);
}

export async function deleteReport(userId, reportId) {
  await getOwnedReport(userId, reportId);
  await prisma.report.delete({ where: { id: reportId } });
}
