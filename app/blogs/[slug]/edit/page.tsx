import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostForm } from "@/components/posts/post-form";
import { buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/states";
import { AppError } from "@/lib/errors";
import { listCommunityOptions } from "@/lib/services/communities";
import { getPostForEditing } from "@/lib/services/posts";
import { requirePageUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: PageProps<"/blogs/[slug]/edit">) {
  const { slug } = await params;
  const user = await requirePageUser(`/blogs/${slug}/edit`);
  const post = await getPostForEditing(user, slug).catch((error: unknown) => {
    if (error instanceof AppError && error.status === 404) notFound();
    if (error instanceof AppError && error.status === 403) return null;
    throw error;
  });

  if (!post) {
    return (
      <EmptyState title="This post isn’t yours to edit" action={<Link href={`/blogs/${slug}`} className={buttonClass("secondary")}>Read the post</Link>}>
        Only its author can change it.
      </EmptyState>
    );
  }
  return (
    <>
      <PageHeader title="Edit post" />
      <PostForm communities={await listCommunityOptions()} post={post} />
    </>
  );
}
