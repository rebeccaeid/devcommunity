import { readBody, route } from "@/lib/http";
import { revalidateProfile } from "@/lib/revalidate";
import { listSavedPostIds } from "@/lib/services/bookmarks";
import { listJoinedCommunityIds } from "@/lib/services/communities";
import { updateProfile } from "@/lib/services/users";
import { getCurrentUser, requireUser } from "@/lib/session";
import { updateProfileSchema } from "@/schemas/profile";
import type { Viewer } from "@/types";

/**
 * What the cached public pages can't know: who is looking, what they joined and
 * saved. Being signed out is a normal answer here, so guests get 200, not 401.
 */
export const GET = route(async () => {
  const user = await getCurrentUser();
  const viewer: Viewer = user
    ? {
        user,
        joinedCommunityIds: await listJoinedCommunityIds(user.id),
        savedPostIds: await listSavedPostIds(user.id),
      }
    : { user: null, joinedCommunityIds: [], savedPostIds: [] };
  return Response.json(viewer, { headers: { "Cache-Control": "private, no-store" } });
});

export const PATCH = route(async (request: Request) => {
  const user = await requireUser();
  const profile = await updateProfile(user, await readBody(request, updateProfileSchema));
  revalidateProfile(profile.username);
  return Response.json(profile);
});
