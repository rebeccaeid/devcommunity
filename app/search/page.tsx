import type { Metadata } from "next";
import Link from "next/link";
import { CommunityCard } from "@/components/communities/community-card";
import { PostList } from "@/components/posts/post-row";
import { DeveloperCard } from "@/components/profile/developer-card";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/states";
import { searchSite } from "@/lib/services/search";
import { siteSearchSchema } from "@/schemas/query";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const parsed = siteSearchSchema.safeParse(await searchParams);
  if (!parsed.success) {
    return (
      <EmptyState title="Search DevCommunity">Type at least two characters in the search box above.</EmptyState>
    );
  }
  const { q } = parsed.data;
  const { posts, communities, developers } = await searchSite(parsed.data);
  const nothing = posts.total + communities.total + developers.total === 0;

  return (
    <>
      <PageHeader title={`Results for “${q}”`} />
      {nothing && (
        <EmptyState title="Nothing found" action={<Link href="/topics" className={buttonClass("secondary")}>Browse topics</Link>}>
          Check the spelling or try a broader word.
        </EmptyState>
      )}
      <div className="space-y-12">
        {communities.items.length > 0 && (
          <section aria-labelledby="communities-title">
            <h2 id="communities-title" className="mb-4 text-xl font-semibold">Communities</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {communities.items.map((community) => <CommunityCard key={community.id} community={community} />)}
            </div>
          </section>
        )}
        {developers.items.length > 0 && (
          <section aria-labelledby="developers-title">
            <h2 id="developers-title" className="mb-4 text-xl font-semibold">Developers</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {developers.items.map((developer) => <DeveloperCard key={developer.id} developer={developer} />)}
            </div>
          </section>
        )}
        {posts.items.length > 0 && (
          <section aria-labelledby="posts-title">
            <h2 id="posts-title" className="mb-4 text-xl font-semibold">Blogs ({posts.total})</h2>
            <PostList posts={posts.items} />
            <Pagination path="/search" params={{ q }} page={posts.page} totalPages={posts.totalPages} />
          </section>
        )}
      </div>
    </>
  );
}
