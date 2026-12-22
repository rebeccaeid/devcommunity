import { readBody, readQuery, route } from "@/lib/http";
import { revalidatePost } from "@/lib/revalidate";
import { createPost, listPosts } from "@/lib/services/posts";
import { requireUser } from "@/lib/session";
import { createPostSchema, listPostsSchema } from "@/schemas/post";

export const GET = route(async (request: Request) =>
  Response.json(await listPosts(readQuery(request, listPostsSchema))),
);

export const POST = route(async (request: Request) => {
  const user = await requireUser();
  const post = await createPost(user, await readBody(request, createPostSchema));
  if (post.status === "published") revalidatePost(post);
  return Response.json(post, { status: 201, headers: { Location: `/api/posts/${post.id}` } });
});
