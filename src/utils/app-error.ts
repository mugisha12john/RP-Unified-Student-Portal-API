export class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function notFound(message = "Resource not found") {
  return new AppError(404, "NOT_FOUND", message);
}

export function forbidden(
  message = "You do not have permission to perform this action",
) {
  return new AppError(403, "FORBIDDEN", message);
}
