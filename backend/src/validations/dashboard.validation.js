import { z } from 'zod';

const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected date in YYYY-MM-DD format');

export const overviewSchema = z.object({
  body: z.object({}).passthrough().optional(),
  query: z.object({
    week: dateOnly.optional(),
  }),
  params: z.object({}).passthrough(),
});

export const trendSchema = z.object({
  body: z.object({}).passthrough().optional(),
  query: z.object({
    weeks: z.coerce.number().int().min(2).max(26).optional().default(8),
  }),
  params: z.object({}).passthrough(),
});
