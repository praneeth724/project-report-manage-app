"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Role, User } from "@/lib/types";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { PageLoader } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";

export default function TeamPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[] | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<User[]>("/users").then(setUsers).catch(() => setUsers([]));
  }, []);

  useEffect(load, [load]);

  async function changeRole(user: User, role: Role) {
    setError("");
    setBusyId(user.id);
    try {
      await api(`/users/${user.id}/role`, { method: "PATCH", body: { role } });
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to change role.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="Team Members"
        subtitle="Manage roles - managers can view and analyze all team reports."
      />

      {error && (
        <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>
      )}

      {users === null ? (
        <PageLoader />
      ) : (
        <Card>
          <CardBody>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                    <th className="py-2 pr-4 font-medium">Member</th>
                    <th className="py-2 pr-4 font-medium">Role</th>
                    <th className="py-2 pr-4 font-medium">Reports</th>
                    <th className="py-2 font-medium">Change role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-slate-50 last:border-0">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="font-medium text-slate-800">
                              {user.name}
                              {user.id === me?.id && <span className="ml-1 text-slate-400">(you)</span>}
                            </p>
                            <p className="text-[11px] text-slate-400">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <Badge tone={user.role === "MANAGER" ? "indigo" : "slate"}>
                          {user.role === "MANAGER" ? "Manager" : "Team Member"}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{user._count?.reports ?? 0}</td>
                      <td className="py-3">
                        <select
                          value={user.role}
                          disabled={user.id === me?.id || busyId === user.id}
                          onChange={(e) => changeRole(user, e.target.value as Role)}
                          className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs focus:border-indigo-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
                        >
                          <option value="MEMBER">Team Member</option>
                          <option value="MANAGER">Manager</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      )}
    </AppShell>
  );
}
