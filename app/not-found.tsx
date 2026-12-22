import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <EmptyState title="We couldn’t find that page" action={<Link href="/" className={buttonClass("secondary")}>Go to Explore</Link>}>
      The address may be wrong, or the page may have been deleted.
    </EmptyState>
  );
}
