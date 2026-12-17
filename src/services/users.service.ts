import bcrypt from "bcrypt";
import * as repo from "../repositories/base.repository";
import {
  createUser,
  listUsers,
  updateUser,
} from "../repositories/users.repository";
import { AppError } from "../utils/app-error";

export async function list(page: number, limit: number) {
  return listUsers(limit, (page - 1) * limit);
}

export async function create(input: Record<string, unknown>) {
  const password_hash = await bcrypt.hash(String(input.password), 12);
  const { password: _password, ...data } = input;
  return createUser({ ...data, password_hash } as Parameters<
    typeof createUser
  >[0]);
}

export async function update(
  id: number,
  actorId: number,
  input: Record<string, unknown>,
) {
  if (id === actorId && "role" in input)
    throw new AppError(403, "FORBIDDEN", "You cannot change your own role");
  const { password, ...data } = input;
  if (password) data.password_hash = await bcrypt.hash(String(password), 12);
  return updateUser(id, data);
}

export async function remove(id: number, actorId: number) {
  if (id === actorId)
    throw new AppError(
      400,
      "INVALID_OPERATION",
      "You cannot delete your own account",
    );
  await repo.deleteRow("users", id);
}
