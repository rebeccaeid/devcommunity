import Link from "next/link";
import { CommunityCard } from "@/components/communities/community-card";
import { PostList } from "@/components/posts/post-row";
import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { listCommunities } from "@/lib/services/communities";
import { listPosts, listTopics } from "@/lib/services/posts";
import { listDevelopers } from "@/lib/services/users";

// ISR. Everyone sees the same overview. Publishing refreshes it on demand;
// five minutes is the limit for smaller changes such as comment counts.
export const revalidate = 300;

export default async function ExplorePage() {
  const [communities, posts, topics, developers] = await Promise.all([
    listCommunities({ page: 1, limit: 6 }),
    listPosts({ page: 1, limit: 6, sort: "newest" }),
    listTopics(8),
    listDevelopers({ page: 1, limit: 5 }),
  ]);

  return (
    <div className="space-y-12">
      <header className="max-w-3xl">
        <h1 className="text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
          Read what other developers worked out.
        </h1>
        <p className="mt-4 max-w-prose text-lg text-soft">
          Join the communities you care about, follow a topic, and write down what you learned.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/communities" className={buttonClass("primary")}>Browse communities</Link>
          <Link href="/create" className={buttonClass("secondary")}>Write a post</Link>
        </div>
      </header>

      <section aria-labelledby="communities-title">
        <SectionTitle id="communities-title" title="Communities" href="/communities" />
        {communities.items.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {communities.items.map((community) => <CommunityCard key={community.id} community={community} />)}
          </div>
        ) : (
          <EmptyState title="No communities yet">Run the seed script to add the starting set.</EmptyState>
        )}
      </section>

      <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_17rem]">
        <section aria-labelledby="posts-title">
          <SectionTitle id="posts-title" title="Latest blogs" href="/blogs" />
          {posts.items.length > 0 ? (
            <PostList posts={posts.items} />
          ) : (
            <EmptyState title="No posts yet">Be the first to publish one.</EmptyState>
          )}
        </section>
        <div className="space-y-10">
          <section aria-labelledby="topics-title">
            <SectionTitle id="topics-title" title="Top topics" href="/topics" />
            <ul className="divide-y divide-line">
              {topics.map(({ topic, count }) => (
                <li key={topic}>
                  <Link href={`/blogs?topic=${topic}`} className="flex min-h-11 items-center justify-between gap-3 hover:text-accent">
                    <span className="truncate font-mono text-sm">#{topic}</span>
                    <span className="text-sm text-muted">{count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="developers-title">
            <SectionTitle id="developers-title" title="New developers" href="/developers" />
            <ul className="space-y-1">
              {developers.items.map((developer) => (
                <li key={developer.id}>
                  <Link href={`/profile/${developer.username}`} className="flex min-h-12 items-center gap-3 hover:text-accent">
                    <Avatar name={developer.name} image={developer.image} size="sm" />
                    <span className="min-w-0 truncate text-sm">{developer.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ id, title, href }: { id: string; title: string; href: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 id={id} className="text-xl font-semibold">{title}</h2>
      <Link href={href} className="text-sm text-muted hover:text-accent">
        View all<span className="sr-only"> {title.toLowerCase()}</span>
      </Link>
    </div>
  );
}
