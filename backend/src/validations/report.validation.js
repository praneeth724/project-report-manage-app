import { z } from 'zod';

const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected date in YYYY-MM-DD format');
const id = z.coerce.number().int().positive();

const reportBody = z.object({
  weekStart: dateOnly,
  projectId: id,
  tasksCompleted: z.string().trim().min(1, 'Tasks completed is required').max(5000),
  tasksPlanned: z.string().trim().min(1, 'Tasks planned is required').max(5000),
  blockers: z.string().trim().max(5000).optional().or(z.literal('')),
  hoursWorked: z.coerce.number().min(0).max(168).optional().nullable(),
  notes: z.string().trim().max(5000).optional().or(z.literal('')),
});

export const createReportSchema = z.object({
  body: reportBody,
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});

export const updateReportSchema = z.object({
  body: reportBody.partial(),
  query: z.object({}).passthrough(),
  params: z.object({ id }),
});

export const reportIdSchema = z.object({
  body: z.object({}).passthrough().optional(),
  query: z.object({}).passthrough(),
  params: z.object({ id }),
});

export const teamReportsSchema = z.object({
  body: z.object({}).passthrough().optional(),
  query: z.object({
    week: dateOnly.optional(),
    from: dateOnly.optional(),
    to: dateOnly.optional(),
    userId: id.optional(),
    projectId: id.optional(),
    status: z.enum(['DRAFT', 'SUBMITTED']).optional(),
  }),
  params: z.object({}).passthrough(),
});
