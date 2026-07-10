import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';

const publicUser = { id: true, name: true, email: true, role: true, createdAt: true };

export async function listUsers() {
  return prisma.user.findMany({
    select: { ...publicUser, _count: { select: { reports: true } } },
    orderBy: [{ role: 'desc' }, { name: 'asc' }],
  });
}

export async function updateRole(actingUser, targetId, role) {
  if (actingUser.id === targetId) {
    throw ApiError.badRequest('You cannot change your own role');
  }
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw ApiError.notFound('User not found');

  return prisma.user.update({
    where: { id: targetId },
    data: { role },
    select: publicUser,
  });
}
