export type Role = "MEMBER" | "MANAGER";
export type ReportStatus = "DRAFT" | "SUBMITTED";
export type SubmissionStatus = "SUBMITTED" | "PENDING" | "LATE";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt?: string;
  _count?: { reports: number };
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  color: string;
  reportCount: number;
  members: Pick<User, "id" | "name" | "email">[];
}

export interface Report {
  id: number;
  userId: number;
  projectId: number;
  weekStart: string;
  weekEnd: string;
  tasksCompleted: string;
  tasksPlanned: string;
  blockers: string | null;
  hoursWorked: number | null;
  notes: string | null;
  status: ReportStatus;
  submissionStatus: SubmissionStatus;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
  project: Pick<Project, "id" | "name" | "color">;
  user: Pick<User, "id" | "name" | "email">;
}

export interface TeamStatusRow {
  user: Pick<User, "id" | "name" | "email">;
  status: SubmissionStatus;
  report: Report | null;
}

export interface TeamStatus {
  weekStart: string;
  weekEnd: string;
  rows: TeamStatusRow[];
}

export interface DashboardOverview {
  weekStart: string;
  weekEnd: string;
  metrics: {
    totalMembers: number;
    submittedThisWeek: number;
    complianceRate: number;
    openBlockers: number;
  };
  statusByMember: TeamStatusRow[];
  workloadByProject: {
    project: Pick<Project, "id" | "name" | "color">;
    reports: number;
    tasksCompleted: number;
    hours: number;
  }[];
  activity: Report[];
}

export interface TrendPoint {
  week: string;
  tasksCompleted: number;
  hours: number;
  reports: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
