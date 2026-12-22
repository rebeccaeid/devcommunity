import Link from "next/link";
import { formatCount } from "@/lib/text";
import type { CommunityCardData } from "@/types";
import { TopicLink } from "../ui/topic-link";
import { CommunityMark } from "./community-mark";
import { JoinButton } from "./join-button";

export function CommunityCard({ community }: { community: CommunityCardData }) {
  return (
    <article className="flex flex-col rounded-lg border border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        <CommunityMark community={community} />
        <div className="min-w-0">
          <h3 className="truncate font-semibold">
            <Link href={`/communities/${community.slug}`} className="hover:text-accent">{community.name}</Link>
          </h3>
          <p className="text-sm text-muted">{formatCount(community.memberCount, "member")}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-soft">{community.description}</p>
      <div className="mt-3 mb-4 flex flex-wrap gap-x-3 gap-y-1">
        {community.topics.slice(0, 3).map((topic) => <TopicLink key={topic} topic={topic} />)}
      </div>
      <div className="mt-auto"><JoinButton communityId={community.id} name={community.name} /></div>
    </article>
  );
}
