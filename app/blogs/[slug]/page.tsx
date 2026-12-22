import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BookmarkButton } from "@/components/posts/bookmark-button";
import { Comments } from "@/components/posts/comments";
import { Markdown } from "@/components/posts/markdown";
import { PostOwnerActions } from "@/components/posts/post-owner-actions";
import { Avatar } from "@/components/ui/avatar";
import { TopicLink } from "@/components/ui/topic-link";
import { getPublishedPost, listPosts } from "@/lib/services/posts";
import { formatDate } from "@/lib/text";

// ISR. An article changes only when its author edits it, and that edit refreshes
// the page on demand, so an hour is a generous safety net.
export const revalidate = 3600;

// Build the newest posts ahead of time; older ones are built on their first visit.
export async function generateStaticParams() {
  const { items } = await listPosts({ page: 1, limit: 20, sort: "newest" });
  return items.map(({ slug }) => ({ slug }));
}

const loadPost = cache(getPublishedPost);

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await loadPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", title: post.title, description: post.excerpt, authors: [post.author.name] },
  };
}

export default async function BlogPage({ params }: Props) {
  const post = await loadPost((await params).slug);
  if (!post) notFound();

  return (
    <div className="mx-auto max-w-[44rem]">
      <article>
        <header className="mb-10 border-b border-line pb-8">
          <Link href={`/communities/${post.community.slug}`} style={{ color: post.community.color }} className="text-sm font-medium hover:underline">
            {post.community.name}
          </Link>
          <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{post.title}</h1>
          <p className="mt-4 text-lg text-soft">{post.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href={`/profile/${post.author.username}`} className="flex items-center gap-3 hover:text-accent">
              <Avatar name={post.author.name} image={post.author.image} />
              <span className="font-medium">{post.author.name}</span>
            </Link>
            <p className="text-sm text-muted">
              {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
              {" · "}
              {post.readingMinutes} min read
            </p>
            <div className="ml-auto flex items-center gap-2">
              <PostOwnerActions post={{ id: post.id, slug: post.slug, authorId: post.author.id }} />
              <BookmarkButton postId={post.id} title={post.title} />
            </div>
          </div>
        </header>
        <Markdown>{post.content}</Markdown>
        <footer className="mt-10 flex flex-wrap gap-x-4 gap-y-1">
          {post.tags.map((tag) => <TopicLink key={tag} topic={tag} />)}
        </footer>
      </article>
      <Comments postId={post.id} />
    </div>
  );
}
