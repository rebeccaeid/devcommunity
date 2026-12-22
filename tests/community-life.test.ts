import { describe, expect, it } from "vitest";
import { addBookmark, listBookmarks, removeBookmark } from "@/lib/services/bookmarks";
import { addComment, deleteComment, listComments } from "@/lib/services/comments";
import { joinCommunity, leaveCommunity } from "@/lib/services/communities";
import { createPost, updatePost } from "@/lib/services/posts";
import { upsertOAuthUser } from "@/lib/services/users";
import { Community, Membership, Post, User } from "@/models";
import { makeCommunity, makeUser, postInput, setUpDatabase } from "./helpers";

setUpDatabase("community_life");

const page = { page: 1, limit: 10 };

describe("membership", () => {
  it("counts a person once, even when requests race", async () => {
    const user = await makeUser();
    const { id } = await makeCommunity(user);
    const results = await Promise.all([1, 2, 3].map(() => joinCommunity(user, id)));
    expect(results.filter((result) => result.created)).toHaveLength(1);
    expect(await Membership.countDocuments()).toBe(1);
    expect((await Community.findById(id))?.memberCount).toBe(1);
    await leaveCommunity(user, id);
    await leaveCommunity(user, id);
    expect((await Community.findById(id))?.memberCount).toBe(0);
  });
});

describe("comments", () => {
  it("can be deleted by their author or an admin, not by others", async () => {
    const [author, stranger, admin] = [await makeUser(), await makeUser(), await makeUser("admin")];
    const { id } = await makeCommunity(author);
    const post = await createPost(author, postInput(id));
    const first = await addComment(stranger, post.id, "First");
    const second = await addComment(stranger, post.id, "Second");
    // Owning the post doesn't make someone the owner of its comments.
    await expect(deleteComment(author, first.id)).rejects.toMatchObject({ status: 403 });
    await deleteComment(stranger, first.id);
    await deleteComment(admin, second.id);
    expect((await listComments(post.id, page)).total).toBe(0);
    expect((await Post.findById(post.id))?.commentCount).toBe(0);
  });

  it("can't be added to a draft", async () => {
    const author = await makeUser();
    const { id } = await makeCommunity(author);
    const draft = await createPost(author, postInput(id, { status: "draft" }));
    await expect(addComment(author, draft.id, "Hello")).rejects.toMatchObject({ status: 404 });
  });
});

describe("bookmarks", () => {
  it("are private, unique and hidden while a post is a draft", async () => {
    const [author, reader] = [await makeUser(), await makeUser()];
    const { id } = await makeCommunity(author);
    const post = await createPost(author, postInput(id));
    expect(await addBookmark(reader, post.id)).toEqual({ created: true });
    expect(await addBookmark(reader, post.id)).toEqual({ created: false });
    expect((await Post.findById(post.id))?.bookmarkCount).toBe(1);
    expect((await listBookmarks(reader, page)).items).toHaveLength(1);
    expect((await listBookmarks(author, page)).items).toHaveLength(0);
    await updatePost(author, post.id, { status: "draft" });
    expect((await listBookmarks(reader, page)).items).toHaveLength(0);
    await removeBookmark(reader, post.id);
    expect((await Post.findById(post.id))?.bookmarkCount).toBe(0);
  });
});

describe("OAuth users", () => {
  const github = { provider: "github", providerAccountId: "1", name: "Sam Lee", email: "sam@example.com", preferredUsername: "samlee" };

  it("are created once and found again", async () => {
    const first = await upsertOAuthUser(github);
    expect(await upsertOAuthUser(github)).toEqual(first);
    expect(await User.countDocuments()).toBe(1);
  });

  it("aren't linked by email across providers, and get distinct usernames", async () => {
    const first = await upsertOAuthUser(github);
    const second = await upsertOAuthUser({ ...github, provider: "google" });
    expect(second.id).not.toBe(first.id);
    const usernames = (await User.find().lean()).map((user) => user.username);
    expect(new Set(usernames).size).toBe(2);
  });
});
