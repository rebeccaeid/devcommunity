import { readBody, readQuery, route } from "@/lib/http";
import { addComment, listComments } from "@/lib/services/comments";
import { requireUser } from "@/lib/session";
import { createCommentSchema } from "@/schemas/comment";
import { objectIdSchema } from "@/schemas/common";
import { pageQuerySchema } from "@/schemas/query";

type Context = { params: Promise<{ id: string }> };

export const GET = route(async (request: Request, { params }: Context) => {
  const id = objectIdSchema.parse((await params).id);
  return Response.json(await listComments(id, readQuery(request, pageQuerySchema)));
});

export const POST = route(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = objectIdSchema.parse((await params).id);
  const { body } = await readBody(request, createCommentSchema);
  return Response.json(await addComment(user, id, body), { status: 201 });
});
