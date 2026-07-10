import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import { signToken } from '../utils/jwt.js';

const publicUser = { id: true, name: true, email: true, role: true, createdAt: true };

export async function register({ name, email, password, role }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const user = await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 10), role },
    select: publicUser,
  });

  return { user, token: signToken(user) };
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const { password: _pw, ...safe } = user;
  return { user: safe, token: signToken(user) };
}
