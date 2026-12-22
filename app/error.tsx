"use client"; // error boundaries must be Client Components

import { useEffect } from "react";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <EmptyState title="This page didn’t load" action={<button type="button" className={buttonClass("secondary")} onClick={() => retry()}>Try again</button>}>
      Something failed on our side, possibly the database connection.
    </EmptyState>
  );
}
