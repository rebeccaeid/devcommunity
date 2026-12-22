import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { CommunityMark } from "@/components/communities/community-mark";
import { PostList } from "@/components/posts/post-row";
import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { listJoinedCommunities } from "@/lib/services/communities";
import { listPosts } from "@/lib/services/posts";
import { getProfile } from "@/lib/services/users";
import { formatDate } from "@/lib/text";

// ISR. Public and the same for everyone. Saving settings refreshes it on demand.
export const revalidate = 600;

// Nothing is built ahead of time (most profiles are rarely opened), but returning
// a list, even an empty one, is what lets visited profiles be cached.
export function generateStaticParams() {
  return [];
}

const loadProfile = cache(getProfile);

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await loadProfile((await params).username);
  return profile ? { title: profile.name, description: profile.headline || undefined } : {};
}

export default async function ProfilePage({ params }: Props) {
  const profile = await loadProfile((await params).username);
  if (!profile) notFound();
  const [posts, communities] = await Promise.all([
    listPosts({ author: profile.username, page: 1, limit: 10, sort: "newest" }),
    listJoinedCommunities(profile.id),
  ]);

  return (
    <>
      <header className="flex flex-wrap items-start gap-6 border-b border-line pb-8">
        <Avatar name={profile.name} image={profile.image} size="lg" />
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="text-3xl font-semibold tracking-tight">{profile.name}</h1>
          <p className="mt-1 font-mono text-sm text-muted">@{profile.username}</p>
          {profile.headline && <p className="mt-3 text-lg">{profile.headline}</p>}
          {profile.bio && <p className="mt-2 max-w-prose whitespace-pre-line text-soft">{profile.bio}</p>}
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
            {profile.location && <span>{profile.location}</span>}
            {profile.website && (
              <a href={profile.website} rel="nofollow ugc noopener" className="text-accent underline underline-offset-4">
                {new URL(profile.website).hostname}
              </a>
            )}
            <span>Joined {formatDate(profile.joinedAt)}</span>
          </p>
        </div>
      </header>
      <div className="mt-8 grid gap-12 xl:grid-cols-[minmax(0,1fr)_17rem]">
        <section aria-labelledby="posts-title">
          <h2 id="posts-title" className="mb-5 text-xl font-semibold">Published posts</h2>
          {posts.items.length > 0 ? (
            <PostList posts={posts.items} />
          ) : (
            <EmptyState title="No posts yet">{profile.name} hasn’t published anything so far.</EmptyState>
          )}
          {posts.totalPages > 1 && (
            <Link href={`/blogs?author=${profile.username}`} className={buttonClass("secondary")}>See all {posts.total} posts</Link>
          )}
        </section>
        <div className="space-y-10">
          <section aria-labelledby="skills-title">
            <h2 id="skills-title" className="mb-3 text-xl font-semibold">Skills</h2>
            {profile.skills.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => <li key={skill} className="rounded-md bg-raised px-2.5 py-1 text-sm text-soft">{skill}</li>)}
              </ul>
            ) : (
              <p className="text-sm text-muted">None listed.</p>
            )}
          </section>
          <section aria-labelledby="joined-title">
            <h2 id="joined-title" className="mb-3 text-xl font-semibold">Communities</h2>
            {communities.length > 0 ? (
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
            ) : (
              <p className="text-sm text-muted">None joined yet.</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
