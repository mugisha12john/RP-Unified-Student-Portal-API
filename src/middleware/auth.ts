import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError, forbidden } from "../utils/app-error";

type Token = {
  sub: string;
  email: string;
  role: "student" | "lecturer" | "admin";
};

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.header("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token)
    return next(
      new AppError(401, "UNAUTHORIZED", "A bearer token is required"),
    );
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as Token;
    req.user = {
      id: Number(payload.sub),
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch {
    next(new AppError(401, "UNAUTHORIZED", "The token is invalid or expired"));
  }
};

export function allowRoles(
  ...roles: Array<"student" | "lecturer" | "admin">
): RequestHandler {
  return (req, _res, next) =>
    req.user && roles.includes(req.user.role) ? next() : next(forbidden());
}
