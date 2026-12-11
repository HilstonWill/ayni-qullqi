export type ErrorCode = "VALIDATION_ERROR" | "BAD_REQUEST" | "UNAUTHORIZED" | "NOT_FOUND" | "CONFLICT" | "RATE_LIMITED" | "INTERNAL_ERROR";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: ErrorCode,
    message: string,
    public details: unknown[] = [],
  ) {
    super(message);
  }
}

export const notFound = (msg = "Recurso no encontrado") => new ApiError(404, "NOT_FOUND", msg);
export const conflict = (msg: string, details: unknown[] = []) => new ApiError(409, "CONFLICT", msg, details);
export const unauthorized = (msg = "Sesión inválida o expirada") => new ApiError(401, "UNAUTHORIZED", msg);
