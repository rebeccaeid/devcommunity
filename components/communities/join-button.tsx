"use client"; // optimistic state while the join request is in flight

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { useViewer } from "@/components/viewer-provider";
import { api, messageOf } from "@/lib/api-client";

export function JoinButton({ communityId, name }: { communityId: string; name: string }) {
  const { status, viewer, setJoined } = useViewer();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const joined = viewer.joinedCommunityIds.includes(communityId);

  async function toggle() {
    if (!viewer.user) {
      router.push(`/signin?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    setPending(true);
    setError("");
    setJoined(communityId, !joined);
    try {
      await api(`/api/communities/${communityId}/join`, joined ? "DELETE" : "POST");
      router.refresh();
    } catch (cause) {
      setJoined(communityId, joined);
      setError(messageOf(cause));
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        disabled={pending || status === "loading"}
        aria-label={`${joined ? "Leave" : "Join"} ${name}`}
        className={buttonClass(joined ? "quiet" : "secondary", "sm")}
      >
        {joined ? "Leave" : "Join"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
