import { compare, genSaltSync, hash } from 'bcrypt';
const salt = genSaltSync();

export async function hashPassword(password: string) {
  return hash(password, salt);
}

export async function comparePassword(password: string, toCompare: string) {
  return compare(password, toCompare);
}
