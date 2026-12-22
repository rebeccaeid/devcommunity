import { route } from "@/lib/http";
import { deleteComment } from "@/lib/services/comments";
import { requireUser } from "@/lib/session";
import { objectIdSchema } from "@/schemas/common";

type Context = { params: Promise<{ id: string }> };

export const DELETE = route(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = objectIdSchema.parse((await params).id);
  await deleteComment(user, id);
  return new Response(null, { status: 204 });
});
