import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { CommunityCard } from "@/components/communities/community-card";
import { buttonClass } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/states";
import { listCommunities } from "@/lib/services/communities";
import { listCommunitiesSchema, parsePageParams } from "@/schemas/query";

export const metadata: Metadata = { title: "Communities" };

// Dynamic: the result depends on the query string of each request.
export default async function CommunitiesPage({ searchParams }: PageProps<"/communities">) {
  const query = parsePageParams(listCommunitiesSchema, await searchParams);
  const { items, page, totalPages } = await listCommunities(query);

  return (
    <>
      <PageHeader title="Communities">Each one gathers posts and people around a technology.</PageHeader>
      <Form action="/communities" className="mb-8 flex max-w-lg gap-3">
        <label htmlFor="community-search" className="sr-only">Search communities</label>
        <input id="community-search" key={query.search} name="search" type="search" defaultValue={query.search} placeholder="Name or topic" className={inputClass} />
        <button type="submit" className={buttonClass("secondary")}>Search</button>
      </Form>
      {items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((community) => <CommunityCard key={community.id} community={community} />)}
        </div>
      ) : (
        <EmptyState title="No communities found" action={<Link href="/communities" className={buttonClass("secondary")}>Show all communities</Link>}>
          Try a shorter name, or a topic such as “php”.
        </EmptyState>
      )}
      <Pagination path="/communities" params={{ search: query.search, topic: query.topic }} page={page} totalPages={totalPages} />
    </>
  );
}
