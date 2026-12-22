import type { CommunitySummary } from "@/types";

/** The coloured tile that identifies a community wherever it appears. */
export function CommunityMark({ community, large = false }: { community: CommunitySummary; large?: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{ color: community.color, borderColor: community.color }}
      className={`inline-grid shrink-0 place-items-center rounded-md border font-mono font-medium ${large ? "size-16 text-2xl" : "size-10"}`}
    >
      {community.mark}
    </span>
  );
}
