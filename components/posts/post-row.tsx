import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { TopicLink } from "@/components/ui/topic-link";
import { formatCount, formatDate } from "@/lib/text";
import type { PostCardData } from "@/types";
import { BookmarkButton } from "./bookmark-button";

export function PostRow({ post }: { post: PostCardData }) {
  return (
    <article className="flex gap-3 border-b border-line py-6 first:pt-0 last:border-b-0">
      <div className="min-w-0 flex-1">
        <p className="mb-1.5 text-sm">
          <Link href={`/communities/${post.community.slug}`} style={{ color: post.community.color }} className="font-medium hover:underline">
            {post.community.name}
          </Link>
        </p>
        <h3 className="text-xl leading-snug font-semibold">
          <Link href={`/blogs/${post.slug}`} className="hover:text-accent">{post.title}</Link>
        </h3>
        <p className="mt-1.5 max-w-prose text-soft">{post.excerpt}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <Link href={`/profile/${post.author.username}`} className="flex items-center gap-2 hover:text-text">
            <Avatar name={post.author.name} image={post.author.image} size="sm" />
            {post.author.name}
          </Link>
          {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
          <span>{post.readingMinutes} min read</span>
          {post.commentCount > 0 && <span>{formatCount(post.commentCount, "comment")}</span>}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
          {post.tags.map((tag) => <TopicLink key={tag} topic={tag} />)}
        </div>
      </div>
      <BookmarkButton postId={post.id} title={post.title} />
    </article>
  );
}

export function PostList({ posts }: { posts: PostCardData[] }) {
  return <div className="max-w-4xl">{posts.map((post) => <PostRow key={post.id} post={post} />)}</div>;
}
