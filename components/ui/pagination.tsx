import Link from "next/link";
import { buttonClass } from "./button";

type Props = {
  path: string;
  params: Record<string, string | undefined>;
  page: number;
  totalPages: number;
};

/** Plain links, so pages can be shared, bookmarked and reached with Back. */
export function Pagination({ path, params, page, totalPages }: Props) {
  if (totalPages <= 1) return null;
  const hrefFor = (target: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
    if (target > 1) query.set("page", String(target));
    return query.size > 0 ? `${path}?${query}` : path;
  };
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-5">
      {page > 1 ? (
        <Link href={hrefFor(Math.min(page - 1, totalPages))} className={buttonClass("secondary", "sm")}>Previous</Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-muted">
        Page {page} of {totalPages}
      </p>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={buttonClass("secondary", "sm")}>Next</Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
