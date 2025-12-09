import { AppError } from '../lib/appError';
import { comparePassword, hashPassword } from '../lib/bcrypt';
import { prisma } from '../lib/prisma.client';
import { ERRORS_LABELS } from '../utils/error';

export const createUser = async (data: {
  name: string | null;
  email: string;
  password: string;
}) => {
  const alreadyExists = await prisma.user.findFirst({
    where: {
      email: data.email.toLowerCase(),
    },
  });

  if (alreadyExists) {
    throw new AppError(ERRORS_LABELS.USER_ALREADY_EXISTS, 400);
  }

  if (data.password.length < 5) {
    throw new AppError(ERRORS_LABELS.INVALID_PASSWORD, 400);
  }

  const hashed = await hashPassword(data.password);

  return prisma.user.create({
    data: {
      name: data.name ?? null,
      email: data.email.toLowerCase(),
      password: hashed,
    },
  });
};

export const loginUser = async (data: { email: string; password: string }) => {
  let user = await prisma.user.findFirst({
    where: { email: data.email },
  });

  if (!user) {
    throw new AppError(ERRORS_LABELS.USER_NOT_FOUND, 400);
  }

  const confirmPassword = await comparePassword(data.password, user.password);

  if (!confirmPassword) {
    throw new AppError(ERRORS_LABELS.USER_INVALID_CREDENTIALS, 401);
  }

  return user;
};

export const getUserById = async (id: number) => {
  const user = await prisma.user.findFirst({
    where: { id },
  });

  if (!user) return null;

  return user;
};
