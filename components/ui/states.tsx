import type { ReactNode } from "react";

export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line px-6 py-12 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-muted">{children}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Notice({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={
        tone === "error"
          ? "rounded-md bg-danger-surface px-4 py-3 text-sm text-danger"
          : "rounded-md bg-raised px-4 py-3 text-sm text-success"
      }
    >
      {children}
    </p>
  );
}

const bar = "animate-pulse rounded bg-raised";

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" className="space-y-8 py-6">
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="space-y-3">
          <div className={`${bar} h-5 w-3/5`} />
          <div className={`${bar} h-4 w-full`} />
          <div className={`${bar} h-4 w-1/3`} />
        </div>
      ))}
    </div>
  );
}

export function GridSkeleton() {
  return (
    <div role="status" className="grid gap-4 py-6 sm:grid-cols-2 xl:grid-cols-3">
      <span className="sr-only">Loading</span>
      {Array.from({ length: 6 }, (_, card) => (
        <div key={card} className={`${bar} h-44`} />
      ))}
    </div>
  );
}
