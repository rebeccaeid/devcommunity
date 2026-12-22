import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CommunityMark } from "@/components/communities/community-mark";
import { DeletePostButton } from "@/components/posts/post-owner-actions";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState, ListSkeleton } from "@/components/ui/states";
import type { Actor } from "@/lib/permissions";
import { listJoinedCommunities } from "@/lib/services/communities";
import { listOwnPosts } from "@/lib/services/posts";
import { requirePageUser } from "@/lib/session";
import { formatCount, formatDate } from "@/lib/text";

export const metadata: Metadata = { title: "Dashboard" };

/**
 * Dynamic: reads the session cookie and shows private drafts, so it can never be
 * cached for others. The check runs before anything streams, so guests get a real
 * redirect; only then does the slower content load behind a skeleton.
 */
export default async function DashboardPage() {
  const user = await requirePageUser("/dashboard");
  return (
    <>
      <PageHeader title="Dashboard" action={<Link href="/create" className={buttonClass("primary")}>Write a post</Link>}>
        Signed in as {user.name}
      </PageHeader>
      <Suspense fallback={<ListSkeleton />}>
        <Overview actor={user} />
      </Suspense>
    </>
  );
}

async function Overview({ actor }: { actor: Actor }) {
  const [posts, communities] = await Promise.all([listOwnPosts(actor), listJoinedCommunities(actor.id)]);
  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_17rem]">
      <section aria-labelledby="own-posts-title">
        <h2 id="own-posts-title" className="mb-4 text-xl font-semibold">Your posts</h2>
        {posts.length === 0 && (
          <EmptyState title="You haven’t written anything yet">Start a draft and publish when it’s ready.</EmptyState>
        )}
        <ul className="divide-y divide-line">
          {posts.map((post) => (
            <li key={post.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0 basis-72 grow">
                <Link href={post.status === "published" ? `/blogs/${post.slug}` : `/blogs/${post.slug}/edit`} className="font-medium hover:text-accent">
                  {post.title}
                </Link>
                <p className="mt-1 text-sm text-muted">
                  <span className={post.status === "published" ? "text-success" : "text-accent"}>
                    {post.status === "published" ? "Published" : "Draft"}
                  </span>
                  {" · "}{post.community.name}{" · edited "}{formatDate(post.updatedAt)}
                  {post.commentCount > 0 && ` · ${formatCount(post.commentCount, "comment")}`}
                </p>
              </div>
              <div className="flex gap-2">
                <Link href={`/blogs/${post.slug}/edit`} className={buttonClass("secondary", "sm")}>
                  Edit<span className="sr-only"> {post.title}</span>
                </Link>
                <DeletePostButton postId={post.id} />
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="own-communities-title">
        <h2 id="own-communities-title" className="mb-3 text-xl font-semibold">Your communities</h2>
        {communities.length === 0 && (
          <p className="text-soft">
            None yet. <Link href="/communities" className="text-accent underline underline-offset-4">Find one to join</Link>.
          </p>
        )}
        <ul className="space-y-1">
          {communities.map((community) => (
            <li key={community.id}>
              <Link href={`/communities/${community.slug}`} className="flex min-h-12 items-center gap-3 text-sm hover:text-accent">
                <CommunityMark community={community} />
                {community.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
