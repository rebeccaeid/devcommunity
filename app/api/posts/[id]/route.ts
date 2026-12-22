import { readBody, route } from "@/lib/http";
import { revalidatePost } from "@/lib/revalidate";
import { deletePost, getPostById, updatePost } from "@/lib/services/posts";
import { getCurrentUser, requireUser } from "@/lib/session";
import { objectIdSchema } from "@/schemas/common";
import { updatePostSchema } from "@/schemas/post";

type Context = { params: Promise<{ id: string }> };

export const GET = route(async (_request: Request, { params }: Context) => {
  const id = objectIdSchema.parse((await params).id);
  const viewer = await getCurrentUser();
  return Response.json(await getPostById(id, viewer?.id ?? null));
});

export const PATCH = route(async (request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = objectIdSchema.parse((await params).id);
  const { before, after } = await updatePost(user, id, await readBody(request, updatePostSchema));
  revalidatePost(before, after);
  return Response.json(after);
});

export const DELETE = route(async (_request: Request, { params }: Context) => {
  const user = await requireUser();
  const id = objectIdSchema.parse((await params).id);
  revalidatePost(await deletePost(user, id));
  return new Response(null, { status: 204 });
});
