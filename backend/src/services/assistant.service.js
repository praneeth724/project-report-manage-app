import { GoogleGenAI } from '@google/genai';
import prisma from '../config/prisma.js';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import { startOfWeek, addDays, toDateOnly } from '../utils/week.js';

/**
 * AI Chat Assistant ("Good to Have" feature).
 *
 * Approach: lightweight context-stuffing RAG. The last 4 weeks of submitted
 * reports are serialized into the system prompt, so the model answers
 * questions grounded in real team data instead of hallucinating.
 *
 * Data privacy: only report content already visible to managers is sent to
 * the LLM provider; no passwords or user IDs are included.
 */

const client = env.geminiApiKey ? new GoogleGenAI({ apiKey: env.geminiApiKey }) : null;

async function buildReportContext() {
  const rangeStart = addDays(startOfWeek(new Date()), -21); // last 4 weeks

  const reports = await prisma.report.findMany({
    where: { weekStart: { gte: rangeStart }, status: 'SUBMITTED' },
    include: {
      user: { select: { name: true } },
      project: { select: { name: true } },
    },
    orderBy: [{ weekStart: 'desc' }, { userId: 'asc' }],
    take: 60,
  });

  if (reports.length === 0) return 'No reports have been submitted in the last 4 weeks.';

  return reports
    .map((r) => {
      const lines = [
        `--- Report ---`,
        `Member: ${r.user.name}`,
        `Week: ${toDateOnly(r.weekStart)} to ${toDateOnly(r.weekEnd)}`,
        `Project: ${r.project.name}`,
        `Tasks completed:\n${r.tasksCompleted}`,
        `Tasks planned next week:\n${r.tasksPlanned}`,
      ];
      if (r.blockers) lines.push(`Blockers: ${r.blockers}`);
      if (r.hoursWorked != null) lines.push(`Hours worked: ${r.hoursWorked}`);
      return lines.join('\n');
    })
    .join('\n\n');
}

export function isAssistantEnabled() {
  return Boolean(client);
}

export async function chat({ message, history }) {
  if (!client) {
    throw new ApiError(
      503,
      'AI assistant is not configured. Set GEMINI_API_KEY in backend/.env to enable it.'
    );
  }

  const context = await buildReportContext();

  const system = [
    'You are TeamPulse Assistant, an analytics helper embedded in a weekly report dashboard.',
    'You answer questions from managers about their team activity, using ONLY the report data below.',
    'Be concise and specific: name people, projects, and weeks. Use short bullet points where helpful.',
    'If the data does not contain the answer, say so plainly - never invent reports or numbers.',
    `Today's date is ${toDateOnly(new Date())}. Weeks run Monday to Sunday.`,
    '',
    '=== TEAM REPORT DATA (last 4 weeks, submitted reports only) ===',
    context,
  ].join('\n');

  // Gemini uses 'model' for the assistant role and a { role, parts } shape.
  const contents = [...history, { role: 'user', content: message }].map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const response = await client.models.generateContent({
    model: env.geminiModel,
    contents,
    config: {
      systemInstruction: system,
      maxOutputTokens: 1024,
    },
  });

  const reply = response.text;

  if (!reply) {
    return { reply: 'I was unable to answer that question. Please try rephrasing it.' };
  }

  return { reply };
}
