import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PostList } from "@/components/posts/post-row";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState, ListSkeleton } from "@/components/ui/states";
import type { Actor } from "@/lib/permissions";
import { listBookmarks } from "@/lib/services/bookmarks";
import { requirePageUser } from "@/lib/session";
import { pageQuerySchema, parsePageParams } from "@/schemas/query";

export const metadata: Metadata = { title: "Bookmarks" };

// Dynamic: private to the signed-in user.
export default async function BookmarksPage({ searchParams }: PageProps<"/bookmarks">) {
  const user = await requirePageUser("/bookmarks");
  const query = parsePageParams(pageQuerySchema, await searchParams);
  return (
    <>
      <PageHeader title="Bookmarks">Posts you saved. Only you can see this list.</PageHeader>
      <Suspense key={query.page} fallback={<ListSkeleton />}>
        <SavedPosts actor={user} query={query} />
      </Suspense>
    </>
  );
}

async function SavedPosts({ actor, query }: { actor: Actor; query: { page: number; limit: number } }) {
  const { items, total, page, totalPages } = await listBookmarks(actor, query);
  if (total === 0) {
    return (
      <EmptyState title="No bookmarks yet" action={<Link href="/blogs" className={buttonClass("secondary")}>Browse blogs</Link>}>
        Use the bookmark button on any post to keep it here.
      </EmptyState>
    );
  }
  return (
    <>
      <PostList posts={items} />
      <Pagination path="/bookmarks" params={{}} page={page} totalPages={totalPages} />
    </>
  );
}
