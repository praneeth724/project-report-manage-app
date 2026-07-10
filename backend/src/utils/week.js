/**
 * Week helpers. A "week" is Monday..Sunday, stored as UTC date-only values.
 * The submission deadline is the end of the reported week (Sunday 23:59 UTC).
 */

/** Parse a YYYY-MM-DD string into a UTC midnight Date. */
export function parseDateOnly(value) {
  return new Date(`${value}T00:00:00.000Z`);
}

/** Format a Date as YYYY-MM-DD. */
export function toDateOnly(date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

/** Monday 00:00 UTC of the week containing `date`. */
export function startOfWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay(); // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(d, diff);
}

/** Sunday of the week starting at `weekStart`. */
export function endOfWeek(weekStart) {
  return addDays(weekStart, 6);
}

/** Deadline for a week = Sunday 23:59:59.999 UTC. */
export function deadlineOf(weekStart) {
  const d = endOfWeek(weekStart);
  d.setUTCHours(23, 59, 59, 999);
  return d;
}

/**
 * Submission status for a (possibly missing) report of a given week.
 * - SUBMITTED: submitted before the deadline
 * - LATE:      submitted after the deadline, or missing when the deadline passed
 * - PENDING:   not submitted yet, deadline has not passed
 */
export function computeSubmissionStatus(report, weekStart, now = new Date()) {
  const deadline = deadlineOf(weekStart);
  if (report && report.status === 'SUBMITTED') {
    return report.submittedAt && report.submittedAt > deadline ? 'LATE' : 'SUBMITTED';
  }
  return now > deadline ? 'LATE' : 'PENDING';
}

/** Count non-empty lines - used to turn "one task per line" text into a task count. */
export function countLines(text) {
  if (!text) return 0;
  return text.split(/\r?\n/).filter((line) => line.trim().length > 0).length;
}
