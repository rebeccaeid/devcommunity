import type { FieldErrors } from "./errors";

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields: FieldErrors = {},
  ) {
    super(message);
  }
}

/** fetch() for our own API from the browser: JSON in, JSON out, readable errors. */
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
  } catch {
    throw new ApiRequestError(0, "Can't reach the server. Check your connection and try again.");
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiRequestError(
      response.status,
      data?.error?.message ?? "Something went wrong. Try again.",
      data?.error?.fields,
    );
  }
  return data as T;
}

export const messageOf = (error: unknown) =>
  error instanceof ApiRequestError ? error.message : "Something went wrong. Try again.";
