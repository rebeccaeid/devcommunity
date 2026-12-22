"use client"; // comments load, post and delete without rebuilding the cached article

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Field, inputClass } from "@/components/ui/field";
import { ListSkeleton, Notice } from "@/components/ui/states";
import { useViewer } from "@/components/viewer-provider";
import { api, messageOf } from "@/lib/api-client";
import { formatDate } from "@/lib/text";
import { createCommentSchema } from "@/schemas/comment";
import type { CommentData, Paginated } from "@/types";

export function Comments({ postId }: { postId: string }) {
  const { status, viewer } = useViewer();
  const pathname = usePathname();
  const [comments, setComments] = useState<CommentData[] | null>(null);
  const [total, setTotal] = useState(0);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [loadError, setLoadError] = useState("");

  const load = useCallback(
    (page: number) =>
      api<Paginated<CommentData>>(`/api/posts/${postId}/comments?page=${page}`).then(
        (result) => {
          setLoadError("");
          setTotal(result.total);
          setNextPage(result.page < result.totalPages ? result.page + 1 : null);
          setComments((current) => {
            if (page === 1 || !current) return result.items;
            // A comment posted since the last load shifts pages by one; skip repeats.
            const known = new Set(current.map((comment) => comment.id));
            return [...current, ...result.items.filter((comment) => !known.has(comment.id))];
          });
        },
        (cause) => setLoadError(messageOf(cause)),
      ),
    [postId],
  );

  useEffect(() => {
    void load(1);
  }, [load]);

  const canDelete = (comment: CommentData) =>
    viewer.user?.id === comment.author.id || viewer.user?.role === "admin";

  return (
    <section aria-labelledby="comments-title" className="mt-14 border-t border-line pt-8">
      <h2 id="comments-title" className="text-xl font-semibold">
        Comments{total > 0 && ` (${total})`}
      </h2>

      <div className="mt-5">
        {status === "ready" && !viewer.user && (
          <p className="text-soft">
            <Link href={`/signin?callbackUrl=${encodeURIComponent(pathname)}`} className="text-accent underline underline-offset-4">Sign in</Link>{" "}
            to join the discussion.
          </p>
        )}
        {viewer.user && (
          <CommentForm
            postId={postId}
            onAdded={(comment) => {
              setComments((current) => [comment, ...(current ?? [])]);
              setTotal((count) => count + 1);
            }}
          />
        )}
      </div>

      {loadError && (
        <div className="mt-6 space-y-3">
          <Notice tone="error">{loadError}</Notice>
          <button type="button" className={buttonClass("secondary", "sm")} onClick={() => load(1)}>Reload comments</button>
        </div>
      )}
      {!comments && !loadError && <ListSkeleton rows={2} />}
      {comments?.length === 0 && <p className="mt-6 text-muted">No comments yet.</p>}

      <ul className="mt-6 divide-y divide-line">
        {comments?.map((comment) => (
          <li key={comment.id} className="flex gap-3 py-5">
            <Avatar name={comment.author.name} image={comment.author.image} />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted">
                <Link href={`/profile/${comment.author.username}`} className="font-medium text-text hover:text-accent">{comment.author.name}</Link>
                {" · "}
                <time dateTime={comment.createdAt}>{formatDate(comment.createdAt)}</time>
              </p>
              <p className="mt-1 break-words whitespace-pre-wrap text-soft">{comment.body}</p>
              {canDelete(comment) && (
                <ConfirmButton
                  label="Delete comment"
                  title="Delete this comment?"
                  className="mt-1 min-h-9 text-sm text-muted hover:text-danger"
                  onConfirm={async () => {
                    await api(`/api/comments/${comment.id}`, "DELETE");
                    setComments((current) => current?.filter((other) => other.id !== comment.id) ?? null);
                    setTotal((count) => count - 1);
                  }}
                >
                  This can’t be undone.
                </ConfirmButton>
              )}
            </div>
          </li>
        ))}
      </ul>
      {nextPage && (
        <button type="button" className={buttonClass("secondary", "sm")} onClick={() => load(nextPage)}>
          Show older comments
        </button>
      )}
    </section>
  );
}

function CommentForm({ postId, onAdded }: { postId: string; onAdded: (comment: CommentData) => void }) {
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = createCommentSchema.safeParse({ body });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setPending(true);
    setError("");
    try {
      onAdded(await api<CommentData>(`/api/posts/${postId}/comments`, "POST", parsed.data));
      setBody("");
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <Field id="comment" label="Add a comment" error={error}>
        {(field) => (
          <textarea {...field} rows={3} value={body} onChange={(event) => setBody(event.target.value)} className={inputClass} />
        )}
      </Field>
      <button type="submit" disabled={pending} className={buttonClass("primary", "sm")}>
        {pending ? "Posting…" : "Post comment"}
      </button>
    </form>
  );
}
