"use client"; // holds shared browser state: who is signed in, what they joined and saved

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/lib/api-client";
import type { Viewer } from "@/types";

type ViewerState = {
  /** "loading" until /api/me answers; "error" if it can't be reached. */
  status: "loading" | "ready" | "error";
  viewer: Viewer;
  setJoined: (communityId: string, joined: boolean) => void;
  setSaved: (postId: string, saved: boolean) => void;
};

const guest: Viewer = { user: null, joinedCommunityIds: [], savedPostIds: [] };
const ViewerContext = createContext<ViewerState | null>(null);

const toggle = (ids: string[], id: string, on: boolean) =>
  on ? [...ids.filter((other) => other !== id), id] : ids.filter((other) => other !== id);

/**
 * Public pages are cached and identical for everyone, so they can't contain the
 * session. This provider fetches it once per page load; buttons read it from here.
 * The page content passed as `children` is still rendered on the server.
 */
export function ViewerProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ViewerState["status"]>("loading");
  const [viewer, setViewer] = useState<Viewer>(guest);

  useEffect(() => {
    let active = true;
    api<Viewer>("/api/me").then(
      (result) => {
        if (!active) return;
        setViewer(result);
        setStatus("ready");
      },
      () => active && setStatus("error"),
    );
    return () => {
      active = false;
    };
  }, []);

  const setJoined = useCallback(
    (id: string, joined: boolean) =>
      setViewer((now) => ({ ...now, joinedCommunityIds: toggle(now.joinedCommunityIds, id, joined) })),
    [],
  );
  const setSaved = useCallback(
    (id: string, saved: boolean) =>
      setViewer((now) => ({ ...now, savedPostIds: toggle(now.savedPostIds, id, saved) })),
    [],
  );

  const value = useMemo(() => ({ status, viewer, setJoined, setSaved }), [status, viewer, setJoined, setSaved]);
  return <ViewerContext value={value}>{children}</ViewerContext>;
}

export function useViewer() {
  const value = useContext(ViewerContext);
  if (!value) throw new Error("useViewer must be used inside ViewerProvider");
  return value;
}
