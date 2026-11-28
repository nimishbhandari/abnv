import type { ErrorRequestHandler } from "express";
import { ZodError, type ZodType, type z } from "zod";

export class HttpError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const notFound = (what = "Not found") => new HttpError(404, what);
export const badRequest = (message: string) => new HttpError(400, message);
export const unauthorized = (message = "Please log in") => new HttpError(401, message);
export const forbidden = (message = "You don't have access to this") => new HttpError(403, message);

/** Parses a request body with a shared zod schema, turning failures into a 400. */
export function parse<T extends ZodType>(schema: T, data: unknown): z.infer<T> {
  return schema.parse(data);
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) fields[issue.path.join(".")] ??= issue.message;
    res.status(400).json({ error: error.issues[0]?.message ?? "Invalid input", fields });
    return;
  }
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message, details: error.details });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Something went wrong. Please try again." });
};
