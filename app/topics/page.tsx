import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/states";
import { listTopics } from "@/lib/services/posts";

export const metadata: Metadata = { title: "Topics" };

// ISR. Counts change only when posts do, and publishing refreshes them.
export const revalidate = 300;

export default async function TopicsPage() {
  const topics = await listTopics(100);
  return (
    <>
      <PageHeader title="Topics">Every topic used in a published post, most used first.</PageHeader>
      {topics.length > 0 ? (
        <ul className="grid gap-x-10 sm:grid-cols-2 xl:grid-cols-3">
          {topics.map(({ topic, count }) => (
            <li key={topic} className="border-b border-line">
              <Link href={`/blogs?topic=${topic}`} className="flex min-h-12 items-center justify-between gap-3 hover:text-accent">
                <span className="truncate font-mono text-sm">#{topic}</span>
                <span className="text-sm text-muted">{count} {count === 1 ? "post" : "posts"}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No topics yet">Topics appear once posts are published.</EmptyState>
      )}
    </>
  );
}
