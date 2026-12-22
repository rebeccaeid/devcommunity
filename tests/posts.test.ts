import { describe, expect, it } from "vitest";
import { addBookmark } from "@/lib/services/bookmarks";
import { addComment } from "@/lib/services/comments";
import { createPost, deletePost, getPostById, getPublishedPost, listPosts, listTopics, updatePost } from "@/lib/services/posts";
import { Bookmark, Comment, Post } from "@/models";
import { listPostsSchema } from "@/schemas/post";
import { makeCommunity, makeUser, postInput, setUpDatabase } from "./helpers";

setUpDatabase("posts");

const list = (query: Record<string, unknown> = {}) => listPosts(listPostsSchema.parse(query));

async function setup() {
  const [author, stranger, admin] = [await makeUser(), await makeUser(), await makeUser("admin")];
  const community = await makeCommunity(author);
  return { author, stranger, admin, community };
}

describe("ownership", () => {
  it("lets the author edit and refuses everyone else, admins included", async () => {
    const { author, stranger, admin, community } = await setup();
    const post = await createPost(author, postInput(community.id));

    const { after } = await updatePost(author, post.id, { title: "A retitled post" });
    expect(after).toMatchObject({ title: "A retitled post", slug: post.slug });
    await expect(updatePost(stranger, post.id, { title: "Taken over!" })).rejects.toMatchObject({ status: 403 });
    await expect(updatePost(admin, post.id, { title: "Taken over!" })).rejects.toMatchObject({ status: 403 });
    expect((await getPostById(post.id, null)).title).toBe("A retitled post");
  });

  it("refuses deletion by a stranger and leaves the post in place", async () => {
    const { author, stranger, community } = await setup();
    const post = await createPost(author, postInput(community.id));
    await expect(deletePost(stranger, post.id)).rejects.toMatchObject({ status: 403 });
    expect(await Post.countDocuments()).toBe(1);
  });

  it("lets an admin delete, and removes comments and bookmarks too", async () => {
    const { author, stranger, admin, community } = await setup();
    const post = await createPost(author, postInput(community.id));
    await addComment(stranger, post.id, "Nice post");
    await addBookmark(stranger, post.id);
    await deletePost(admin, post.id);
    expect([await Post.countDocuments(), await Comment.countDocuments(), await Bookmark.countDocuments()]).toEqual([0, 0, 0]);
  });
});

describe("drafts", () => {
  it("are visible only to their author", async () => {
    const { author, stranger, admin, community } = await setup();
    const draft = await createPost(author, postInput(community.id, { status: "draft" }));
    expect((await getPostById(draft.id, author.id)).id).toBe(draft.id);
    await expect(getPostById(draft.id, null)).rejects.toMatchObject({ status: 404 });
    await expect(updatePost(stranger, draft.id, { title: "Taken over!" })).rejects.toMatchObject({ status: 404 });
    await expect(deletePost(admin, draft.id)).rejects.toMatchObject({ status: 404 });
    expect(await getPublishedPost(draft.slug)).toBeNull();
    expect((await list()).total).toBe(0);
    expect(await listTopics()).toEqual([]);
  });

  it("keep their first publication date when republished", async () => {
    const { author, community } = await setup();
    const post = await createPost(author, postInput(community.id));
    await updatePost(author, post.id, { status: "draft" });
    const { after } = await updatePost(author, post.id, { status: "published" });
    expect(after.publishedAt).toBe(post.publishedAt);
  });
});

describe("listing", () => {
  it("filters by community, topic and author", async () => {
    const { author, stranger, community } = await setup();
    const other = await makeCommunity(author);
    await createPost(author, postInput(community.id, { tags: ["react"] }));
    await createPost(stranger, postInput(other.id, { tags: ["php"] }));
    expect((await list({ community: community.slug })).total).toBe(1);
    expect((await list({ topic: "PHP" })).items[0].author.id).toBe(stranger.id);
    expect((await list({ author: author.username, topic: "php" })).total).toBe(0);
    expect((await list({ community: "missing" })).items).toEqual([]);
  });

  it("requires every search word, and finds Next.js by its topic", async () => {
    const { author, community } = await setup();
    await createPost(author, postInput(community.id, { title: "React hooks in depth", tags: ["react"] }));
    await createPost(author, postInput(community.id, { title: "React router basics", tags: ["nextjs"] }));
    expect((await list({ search: "react" })).total).toBe(2);
    expect((await list({ search: "react hooks" })).total).toBe(1);
    expect((await list({ search: "Next.js" })).total).toBe(1);
    expect((await list({ search: "react", community: community.slug, sort: "popular" })).total).toBe(2);
    expect((await list({ search: '"' })).total).toBe(2);
  });

  it("paginates without gaps or repeats", async () => {
    const { author, community } = await setup();
    await Promise.all(Array.from({ length: 7 }, () => createPost(author, postInput(community.id))));
    const pages = await Promise.all([1, 2, 3].map((page) => list({ page, limit: 3 })));
    expect(pages.map((page) => page.items.length)).toEqual([3, 3, 1]);
    expect(pages[0]).toMatchObject({ total: 7, totalPages: 3 });
    expect(new Set(pages.flatMap((page) => page.items.map((post) => post.id))).size).toBe(7);
  });

  it("rejects a community that doesn't exist", async () => {
    const { author } = await setup();
    await expect(createPost(author, postInput("a".repeat(24)))).rejects.toMatchObject({ status: 400 });
  });
});
