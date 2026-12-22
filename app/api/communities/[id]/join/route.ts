import { route } from "@/lib/http";
import { revalidateMembership } from "@/lib/revalidate";
import { joinCommunity, leaveCommunity } from "@/lib/services/communities";
import { requireUser } from "@/lib/session";
import { objectIdSchema } from "@/schemas/common";

type Context = { params: Promise<{ id: string }> };

export const POST = route(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = objectIdSchema.parse((await params).id);
  const { slug, created } = await joinCommunity(user, id);
  revalidateMembership(slug, user.username);
  return Response.json({ joined: true }, { status: created ? 201 : 200 });
});

export const DELETE = route(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = objectIdSchema.parse((await params).id);
  const { slug } = await leaveCommunity(user, id);
  revalidateMembership(slug, user.username);
  return Response.json({ joined: false });
});
