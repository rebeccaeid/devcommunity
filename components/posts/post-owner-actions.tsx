"use client"; // the cached page doesn't know who is looking; this checks in the browser

import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { useViewer } from "@/components/viewer-provider";
import { api } from "@/lib/api-client";

type Props = { post: { id: string; slug: string; authorId: string } };

/** Showing these buttons is a convenience. The API checks ownership itself. */
export function PostOwnerActions({ post }: Props) {
  const { viewer } = useViewer();
  const router = useRouter();
  const isAuthor = viewer.user?.id === post.authorId;
  if (!isAuthor && viewer.user?.role !== "admin") return null;

  return (
    <div className="flex gap-2">
      {isAuthor && <Link href={`/blogs/${post.slug}/edit`} className={buttonClass("secondary", "sm")}>Edit</Link>}
      <DeletePostButton postId={post.id} onDeleted={() => router.push(isAuthor ? "/dashboard" : "/blogs")} />
    </div>
  );
}

export function DeletePostButton({ postId, onDeleted }: { postId: string; onDeleted?: () => void }) {
  const router = useRouter();
  return (
    <ConfirmButton
      label="Delete post"
      title="Delete this post?"
      onConfirm={async () => {
        await api(`/api/posts/${postId}`, "DELETE");
        if (onDeleted) onDeleted();
        router.refresh();
      }}
    >
      The post, its comments and everyone’s bookmarks of it are removed. This can’t be undone.
    </ConfirmButton>
  );
}
