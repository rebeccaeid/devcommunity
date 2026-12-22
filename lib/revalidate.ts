import "server-only";
import { revalidatePath } from "next/cache";
import type { PostCardData } from "@/types";

/** ISR pages that show a post. Called after a write so authors see it immediately. */
export function revalidatePost(...versions: PostCardData[]) {
  for (const post of versions) {
    revalidatePath(`/blogs/${post.slug}`);
    revalidatePath(`/communities/${post.community.slug}`);
    revalidatePath(`/profile/${post.author.username}`);
  }
  revalidatePath("/");
  revalidatePath("/topics");
}

export function revalidateMembership(communitySlug: string, username: string) {
  revalidatePath(`/communities/${communitySlug}`);
  revalidatePath(`/profile/${username}`);
  revalidatePath("/");
}

/** Name and avatar appear beside every post, so cached blog pages are refreshed too. */
export function revalidateProfile(username: string) {
  revalidatePath(`/profile/${username}`);
  revalidatePath("/blogs/[slug]", "page");
  revalidatePath("/communities/[slug]", "page");
  revalidatePath("/");
}
