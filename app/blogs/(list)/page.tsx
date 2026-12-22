import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { PostList } from "@/components/posts/post-row";
import { AutoSubmitSelect } from "@/components/ui/auto-submit-select";
import { buttonClass } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/states";
import { listCommunityOptions } from "@/lib/services/communities";
import { listPosts, listTopics } from "@/lib/services/posts";
import { listPostsSchema } from "@/schemas/post";
import { parsePageParams } from "@/schemas/query";

export const metadata: Metadata = { title: "Blogs" };

// Dynamic: there are endless filter combinations, so each request runs its own query.
export default async function BlogsPage({ searchParams }: PageProps<"/blogs">) {
  const query = parsePageParams(listPostsSchema, await searchParams);
  const [result, communities, topics] = await Promise.all([listPosts(query), listCommunityOptions(), listTopics(30)]);
  const { search, community, topic, author, sort } = query;
  const filtered = Boolean(search || community || topic || author);
  // A topic from a link may be outside the top 30; keep it visible in the select.
  const topicNames = [...new Set([...(topic ? [topic] : []), ...topics.map((row) => row.topic)])];

  return (
    <>
      <PageHeader title="Blogs">
        {result.total} {result.total === 1 ? "post" : "posts"}
        {author && ` by @${author}`}
        {filtered && " match your filters"}
      </PageHeader>
      <Form
        action="/blogs"
        // Uncontrolled inputs keep their old value across navigation unless re-keyed.
        key={JSON.stringify([search, community, topic, author, sort])}
        className="mb-8 grid items-end gap-4 border-b border-line pb-6 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_auto]"
      >
        {author && <input type="hidden" name="author" value={author} />}
        <div>
          <label htmlFor="search" className="mb-1.5 block text-sm font-medium">Search</label>
          <input id="search" name="search" type="search" defaultValue={search} placeholder="Words in the title or text" className={inputClass} />
        </div>
        <div>
          <label htmlFor="community" className="mb-1.5 block text-sm font-medium">Community</label>
          <AutoSubmitSelect id="community" name="community" defaultValue={community ?? ""}>
            <option value="">All</option>
            {communities.map((option) => <option key={option.id} value={option.slug}>{option.name}</option>)}
          </AutoSubmitSelect>
        </div>
        <div>
          <label htmlFor="topic" className="mb-1.5 block text-sm font-medium">Topic</label>
          <AutoSubmitSelect id="topic" name="topic" defaultValue={topic ?? ""}>
            <option value="">All</option>
            {topicNames.map((name) => <option key={name} value={name}>{name}</option>)}
          </AutoSubmitSelect>
        </div>
        <div>
          <label htmlFor="sort" className="mb-1.5 block text-sm font-medium">Sort by</label>
          <AutoSubmitSelect id="sort" name="sort" defaultValue={sort}>
            <option value="newest">Newest</option>
            <option value="popular">Most saved</option>
          </AutoSubmitSelect>
        </div>
        <div className="flex gap-2">
          <button type="submit" className={buttonClass("secondary")}>Apply</button>
          {filtered && <Link href="/blogs" className={buttonClass("quiet")}>Clear</Link>}
        </div>
      </Form>
      {result.items.length > 0 ? (
        <PostList posts={result.items} />
      ) : (
        <EmptyState title="No posts found" action={<Link href="/blogs" className={buttonClass("secondary")}>Show all posts</Link>}>
          Nothing matches this combination. Remove a filter or use fewer words.
        </EmptyState>
      )}
      <Pagination
        path="/blogs"
        params={{ search, community, topic, author, sort: sort === "newest" ? undefined : sort }}
        page={result.page}
        totalPages={result.totalPages}
      />
    </>
  );
}
