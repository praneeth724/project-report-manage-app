"use client";

import { addDays, formatWeekRange, parseDateOnly, toDateOnly, currentWeekStart } from "@/lib/date";

interface WeekPickerProps {
  weekStart: string;
  onChange: (weekStart: string) => void;
  /** Disable navigating into future weeks (default true). */
  maxCurrentWeek?: boolean;
}

export function WeekPicker({ weekStart, onChange, maxCurrentWeek = true }: WeekPickerProps) {
  const weekEnd = toDateOnly(addDays(parseDateOnly(weekStart), 6));
  const isCurrent = weekStart === currentWeekStart();

  function shift(weeks: number) {
    onChange(toDateOnly(addDays(parseDateOnly(weekStart), 7 * weeks)));
  }

  return (
    <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white p-1">
      <button
        type="button"
        onClick={() => shift(-1)}
        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
        aria-label="Previous week"
      >
        <Chevron dir="left" />
      </button>
      <span className="min-w-[130px] text-center text-xs font-medium text-slate-700">
        {formatWeekRange(weekStart, weekEnd)}
        {isCurrent && <span className="ml-1.5 text-indigo-600">(this week)</span>}
      </span>
      <button
        type="button"
        onClick={() => shift(1)}
        disabled={maxCurrentWeek && isCurrent}
        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
        aria-label="Next week"
      >
        <Chevron dir="right" />
      </button>
    </div>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {dir === "left" ? <path d="M10 3L5 8l5 5" /> : <path d="M6 3l5 5-5 5" />}
    </svg>
  );
}
