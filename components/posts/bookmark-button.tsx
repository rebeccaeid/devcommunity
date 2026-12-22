"use client"; // optimistic state while the bookmark request is in flight

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { useViewer } from "@/components/viewer-provider";
import { api, messageOf } from "@/lib/api-client";

export function BookmarkButton({ postId, title }: { postId: string; title: string }) {
  const { status, viewer, setSaved } = useViewer();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const saved = viewer.savedPostIds.includes(postId);

  async function toggle() {
    if (!viewer.user) {
      router.push(`/signin?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    setPending(true);
    setError("");
    setSaved(postId, !saved);
    try {
      await api(`/api/posts/${postId}/bookmark`, saved ? "DELETE" : "POST");
    } catch (cause) {
      setSaved(postId, saved);
      setError(messageOf(cause));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="shrink-0">
      <button
        type="button"
        onClick={toggle}
        disabled={pending || status === "loading"}
        aria-pressed={saved}
        aria-label={`Bookmark ${title}`}
        className="grid size-11 place-items-center rounded-md text-muted hover:bg-raised hover:text-text aria-pressed:text-accent"
      >
        <Icon name="bookmark" filled={saved} />
      </button>
      {error && <p role="alert" className="max-w-40 text-sm text-danger">{error}</p>}
    </div>
  );
}
