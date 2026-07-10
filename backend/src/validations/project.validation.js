import { z } from 'zod';

const id = z.coerce.number().int().positive();

const projectBody = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  color: z
    .string()
    .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Color must be a hex value like #6366f1')
    .optional(),
});

export const createProjectSchema = z.object({
  body: projectBody,
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});

export const updateProjectSchema = z.object({
  body: projectBody.partial(),
  query: z.object({}).passthrough(),
  params: z.object({ id }),
});

export const projectIdSchema = z.object({
  body: z.object({}).passthrough().optional(),
  query: z.object({}).passthrough(),
  params: z.object({ id }),
});

export const assignMembersSchema = z.object({
  body: z.object({
    userIds: z.array(id).max(100),
  }),
  query: z.object({}).passthrough(),
  params: z.object({ id }),
});
