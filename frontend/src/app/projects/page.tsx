"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Project, User } from "@/lib/types";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";

const COLOR_CHOICES = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#0ea5e9", "#8b5cf6", "#f43f5e", "#14b8a6"];

interface ProjectFormState {
  name: string;
  description: string;
  color: string;
  memberIds: number[];
}

const emptyForm: ProjectFormState = { name: "", description: "", color: COLOR_CHOICES[0], memberIds: [] };

export default function ProjectsPage() {
  const { user } = useAuth();
  const isManager = user?.role === "MANAGER";

  const [projects, setProjects] = useState<Project[] | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectFormState>(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api<Project[]>("/projects").then(setProjects).catch(() => setProjects([]));
  }, []);

  useEffect(load, [load]);

  useEffect(() => {
    if (isManager) api<User[]>("/users").then(setUsers).catch(() => null);
  }, [isManager]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  }

  function openEdit(project: Project) {
    setEditing(project);
    setForm({
      name: project.name,
      description: project.description ?? "",
      color: project.color,
      memberIds: project.members.map((m) => m.id),
    });
    setError("");
    setModalOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const body = { name: form.name, description: form.description, color: form.color };
      let project: Project;
      if (editing) {
        project = await api<Project>(`/projects/${editing.id}`, { method: "PUT", body });
      } else {
        project = await api<Project>("/projects", { method: "POST", body });
      }
      await api(`/projects/${project.id}/members`, {
        method: "PUT",
        body: { userIds: form.memberIds },
      });
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to save project.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(project: Project) {
    if (!confirm(`Delete project "${project.name}"?`)) return;
    try {
      await api(`/projects/${project.id}`, { method: "DELETE" });
      load();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Unable to delete project.");
    }
  }

  return (
    <AppShell>
      <PageHeader
        title="Projects & Categories"
        subtitle="Projects are attached to every weekly report entry."
        action={isManager ? <Button onClick={openCreate}>+ New project</Button> : undefined}
      />

      {projects === null ? (
        <PageLoader />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description={
            isManager
              ? "Create your first project so team members can tag their reports."
              : "A manager needs to create projects before reports can be tagged."
          }
          action={isManager ? <Button onClick={openCreate}>Create project</Button> : undefined}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id}>
              <CardBody>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <h3 className="text-sm font-semibold text-slate-900">{project.name}</h3>
                  </div>
                  {isManager && (
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(project)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => remove(project)}>
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
                {project.description && (
                  <p className="mt-2 text-xs text-slate-500">{project.description}</p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge tone="slate">{project.reportCount} reports</Badge>
                  <Badge tone="indigo">{project.members.length} members</Badge>
                </div>
                {project.members.length > 0 && (
                  <p className="mt-2 truncate text-[11px] text-slate-400">
                    {project.members.map((m) => m.name).join(", ")}
                  </p>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? `Edit ${editing.name}` : "New project"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={save} className="space-y-4">
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
          <Input
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Client A Website"
            required
            autoFocus
          />
          <Textarea
            label="Description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
          />
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-700">Color</span>
            <div className="flex flex-wrap gap-2">
              {COLOR_CHOICES.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setForm({ ...form, color })}
                  className={`h-7 w-7 rounded-full transition-transform ${
                    form.color === color ? "scale-110 ring-2 ring-slate-900 ring-offset-2" : ""
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Color ${color}`}
                />
              ))}
            </div>
          </div>
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-700">
              Assigned team members (optional)
            </span>
            <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2">
              {users.length === 0 && <p className="px-1 text-xs text-slate-400">No users found.</p>}
              {users.map((u) => (
                <label
                  key={u.id}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={form.memberIds.includes(u.id)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        memberIds: e.target.checked
                          ? [...form.memberIds, u.id]
                          : form.memberIds.filter((id) => id !== u.id),
                      })
                    }
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  {u.name}
                  <span className="text-slate-400">({u.role === "MANAGER" ? "Manager" : "Member"})</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editing ? "Save changes" : "Create project"}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
