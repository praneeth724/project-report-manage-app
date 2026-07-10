import { z } from 'zod';

export const chatSchema = z.object({
  body: z.object({
    message: z.string().trim().min(1, 'Message is required').max(2000),
    history: z
      .array(
        z.object({
          role: z.enum(['user', 'assistant']),
          content: z.string().max(8000),
        })
      )
      .max(20)
      .optional()
      .default([]),
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});
