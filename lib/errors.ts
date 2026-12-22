/** Expected failures. Services throw these; Route Handlers turn them into HTTP responses. */
export type FieldErrors = Record<string, string>;

export class AppError extends Error {
  constructor(
    readonly status: 400 | 401 | 403 | 404,
    readonly code: string,
    message: string,
    readonly fields?: FieldErrors,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const badRequest = (message: string, fields?: FieldErrors) =>
  new AppError(400, "bad_request", message, fields);
/** 401: we don't know who you are. Signing in may help. */
export const unauthorized = () => new AppError(401, "unauthorized", "Sign in to do this.");
/** 403: we know who you are, and you may not do this. Signing in again won't help. */
export const forbidden = (message: string) => new AppError(403, "forbidden", message);
export const notFoundError = (what: string) => new AppError(404, "not_found", `${what} not found.`);
