import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { CommunityMark } from "@/components/communities/community-mark";
import { JoinButton } from "@/components/communities/join-button";
import { PostList } from "@/components/posts/post-row";
import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { TopicLink } from "@/components/ui/topic-link";
import { getCommunityBySlug, listCommunityOptions, listRecentMembers } from "@/lib/services/communities";
import { listPosts } from "@/lib/services/posts";
import { formatCount } from "@/lib/text";

// ISR. Joins and new posts refresh the page on demand; the timer is a safety net.
export const revalidate = 300;

// There are few communities, so all of them are built ahead of time.
export async function generateStaticParams() {
  return (await listCommunityOptions()).map(({ slug }) => ({ slug }));
}

// Shared by the metadata and the page, so one render makes one query.
const loadCommunity = cache(getCommunityBySlug);

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const community = await loadCommunity((await params).slug);
  return community ? { title: community.name, description: community.description } : {};
}

export default async function CommunityPage({ params }: Props) {
  const community = await loadCommunity((await params).slug);
  if (!community) notFound();
  const [posts, members] = await Promise.all([
    listPosts({ community: community.slug, page: 1, limit: 10, sort: "newest" }),
    listRecentMembers(community.id),
  ]);

  return (
    <>
      <header className="border-b border-line pb-8">
        <div className="flex flex-wrap items-start gap-5">
          <CommunityMark community={community} large />
          <div className="min-w-0 flex-1 basis-64">
            <h1 className="text-3xl font-semibold tracking-tight">{community.name}</h1>
            <p className="mt-2 max-w-prose text-soft">{community.description}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
              {community.topics.map((topic) => <TopicLink key={topic} topic={topic} />)}
            </div>
          </div>
          <JoinButton communityId={community.id} name={community.name} />
        </div>
      </header>
      <div className="mt-8 grid gap-12 xl:grid-cols-[minmax(0,1fr)_17rem]">
        <section aria-labelledby="posts-title">
          <h2 id="posts-title" className="mb-5 text-xl font-semibold">Latest blogs</h2>
          {posts.items.length > 0 ? (
            <PostList posts={posts.items} />
          ) : (
            <EmptyState title="No posts yet" action={<Link href="/create" className={buttonClass("secondary")}>Write the first post</Link>}>
              Nobody has published in {community.name} so far.
            </EmptyState>
          )}
          {posts.totalPages > 1 && (
            <Link href={`/blogs?community=${community.slug}`} className={buttonClass("secondary")}>
              See all {posts.total} posts
            </Link>
          )}
        </section>
        <section aria-labelledby="members-title">
          <h2 id="members-title" className="text-xl font-semibold">Members</h2>
          <p className="mt-1 mb-3 text-sm text-muted">{formatCount(community.memberCount, "member")}, newest first</p>
          <ul>
            {members.map((member) => (
              <li key={member.id}>
                <Link href={`/profile/${member.username}`} className="flex min-h-12 items-center gap-3 text-sm hover:text-accent">
                  <Avatar name={member.name} image={member.image} size="sm" />
                  <span className="truncate">{member.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
