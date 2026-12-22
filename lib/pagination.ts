import type { Paginated } from "@/types";

export function paginate<T>(items: T[], total: number, query: { page: number; limit: number }): Paginated<T> {
  return {
    items,
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
  };
}

export const skipFor = (query: { page: number; limit: number }) => (query.page - 1) * query.limit;
