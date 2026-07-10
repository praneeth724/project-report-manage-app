"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import type { DashboardOverview } from "@/lib/types";

/** Workload / task distribution by project over the last 4 weeks. */
export function ProjectChart({ data }: { data: DashboardOverview["workloadByProject"] }) {
  if (data.length === 0) {
    return <p className="py-16 text-center text-xs text-slate-400">No submitted reports in the last 4 weeks.</p>;
  }

  const chartData = data.map((entry) => ({
    name: entry.project.name,
    tasks: entry.tasksCompleted,
    hours: Math.round(entry.hours),
    color: entry.project.color,
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="name"
          width={110}
          tick={{ fontSize: 11, fill: "#334155" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}
          formatter={(value, name) => [value, name === "tasks" ? "Tasks completed" : "Hours"]}
        />
        <Bar dataKey="tasks" radius={[0, 4, 4, 0]} barSize={18}>
          {chartData.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
