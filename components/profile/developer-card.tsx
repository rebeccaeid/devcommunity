import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import type { DeveloperCardData } from "@/types";

export function DeveloperCard({ developer }: { developer: DeveloperCardData }) {
  return (
    <article className="rounded-lg border border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        <Avatar name={developer.name} image={developer.image} />
        <div className="min-w-0">
          <h3 className="truncate font-semibold">
            <Link href={`/profile/${developer.username}`} className="hover:text-accent">{developer.name}</Link>
          </h3>
          <p className="truncate text-sm text-muted">@{developer.username}</p>
        </div>
      </div>
      {developer.headline && <p className="mt-3 text-sm text-soft">{developer.headline}</p>}
      {developer.skills.length > 0 && <p className="mt-2 text-sm text-muted">{developer.skills.slice(0, 5).join(", ")}</p>}
    </article>
  );
}
