import { z } from 'zod';

const id = z.coerce.number().int().positive();

export const updateRoleSchema = z.object({
  body: z.object({
    role: z.enum(['MEMBER', 'MANAGER']),
  }),
  query: z.object({}).passthrough(),
  params: z.object({ id }),
});
