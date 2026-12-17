import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { findByEmail, findPublicById } from "../repositories/auth.repository";
import { AppError } from "../utils/app-error";

export async function login(email: string, password: string) {
  const account = await findByEmail(email);
  if (!account || !(await bcrypt.compare(password, account.password_hash))) {
    throw new AppError(
      401,
      "INVALID_CREDENTIALS",
      "Email or password is incorrect",
    );
  }
  const token = jwt.sign(
    { email: account.email, role: account.role },
    env.JWT_SECRET,
    {
      subject: String(account.id),
      expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    },
  );
  const { password_hash: _passwordHash, ...user } = account;
  return { token, user };
}

export async function me(id: number) {
  const user = await findPublicById(id);
  if (!user)
    throw new AppError(401, "UNAUTHORIZED", "Account no longer exists");
  return user;
}
