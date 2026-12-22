import "server-only";
import { z } from "zod";
import { AppError, badRequest, type FieldErrors } from "./errors";

export function fieldErrors(error: z.ZodError): FieldErrors {
  const fields: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "form";
    fields[key] ??= issue.message;
  }
  return fields;
}

function errorResponse(status: number, code: string, message: string, fields?: FieldErrors) {
  return Response.json({ error: { code, message, ...(fields && { fields }) } }, { status });
}

/** Wraps a Route Handler so every endpoint reports failures in the same shape. */
export function route<Args extends unknown[]>(handler: (...args: Args) => Promise<Response>) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      if (error instanceof AppError) {
        return errorResponse(error.status, error.code, error.message, error.fields);
      }
      if (error instanceof z.ZodError) {
        return errorResponse(400, "validation_error", "Some of the input is not valid.", fieldErrors(error));
      }
      // Details go to the server log only.
      console.error(error);
      return errorResponse(500, "server_error", "Something went wrong on our side. Try again.");
    }
  };
}

/** Parses the body with a schema. Callers only ever see the validated result. */
export async function readBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.output<T>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw badRequest("The request body must be valid JSON.");
  }
  return schema.parse(body);
}

export function readQuery<T extends z.ZodType>(request: Request, schema: T): z.output<T> {
  const entries = [...new URL(request.url).searchParams].filter(([, value]) => value !== "");
  return schema.parse(Object.fromEntries(entries));
}
