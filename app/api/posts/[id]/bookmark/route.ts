import { route } from "@/lib/http";
import { addBookmark, removeBookmark } from "@/lib/services/bookmarks";
import { requireUser } from "@/lib/session";
import { objectIdSchema } from "@/schemas/common";

type Context = { params: Promise<{ id: string }> };

export const POST = route(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = objectIdSchema.parse((await params).id);
  const { created } = await addBookmark(user, id);
  return Response.json({ saved: true }, { status: created ? 201 : 200 });
});

export const DELETE = route(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = objectIdSchema.parse((await params).id);
  await removeBookmark(user, id);
  return Response.json({ saved: false });
});
