import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';

const includeMembers = {
  members: {
    include: { user: { select: { id: true, name: true, email: true } } },
  },
  _count: { select: { reports: true } },
};

function shape(project) {
  const { members, _count, ...rest } = project;
  return {
    ...rest,
    reportCount: _count.reports,
    members: members.map((m) => m.user),
  };
}

export async function listProjects() {
  const projects = await prisma.project.findMany({
    include: includeMembers,
    orderBy: { name: 'asc' },
  });
  return projects.map(shape);
}

export async function createProject(data) {
  const project = await prisma.project.create({
    data: {
      name: data.name,
      description: data.description || null,
      ...(data.color ? { color: data.color } : {}),
    },
    include: includeMembers,
  });
  return shape(project);
}

export async function updateProject(id, data) {
  await ensureExists(id);
  const project = await prisma.project.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.description !== undefined ? { description: data.description || null } : {}),
      ...(data.color !== undefined ? { color: data.color } : {}),
    },
    include: includeMembers,
  });
  return shape(project);
}

export async function deleteProject(id) {
  await ensureExists(id);
  const reportCount = await prisma.report.count({ where: { projectId: id } });
  if (reportCount > 0) {
    throw ApiError.conflict(
      `This project is used by ${reportCount} report(s). Reassign those reports before deleting it.`
    );
  }
  await prisma.project.delete({ where: { id } });
}

/** Replace the full member list of a project (optional feature). */
export async function assignMembers(id, userIds) {
  await ensureExists(id);
  const users = await prisma.user.findMany({ where: { id: { in: userIds } } });
  if (users.length !== new Set(userIds).size) {
    throw ApiError.badRequest('One or more users do not exist');
  }

  await prisma.$transaction([
    prisma.projectMember.deleteMany({ where: { projectId: id } }),
    prisma.projectMember.createMany({
      data: userIds.map((userId) => ({ projectId: id, userId })),
    }),
  ]);

  const project = await prisma.project.findUnique({ where: { id }, include: includeMembers });
  return shape(project);
}

async function ensureExists(id) {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) throw ApiError.notFound('Project not found');
}
