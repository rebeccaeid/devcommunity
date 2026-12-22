import { describe, expect, it } from "vitest";
import { safeCallback } from "@/lib/text";
import { createPostSchema, listPostsSchema, updatePostSchema } from "@/schemas/post";
import { updateProfileSchema } from "@/schemas/profile";
import { parsePageParams } from "@/schemas/query";
import { postInput } from "./helpers";

const id = "a".repeat(24);
const profile = { name: "Rana", headline: "", bio: "", location: "", website: "", skills: [] };

describe("post input", () => {
  it("normalises and de-duplicates topics", () => {
    const { tags } = createPostSchema.parse(postInput(id, { tags: ["Next.js", "#nextjs", "C++"] }));
    expect(tags).toEqual(["nextjs", "cpp"]);
  });
  it("rejects fields a client has no business sending", () => {
    expect(createPostSchema.safeParse({ ...postInput(id), author: id }).success).toBe(false);
    expect(updatePostSchema.safeParse({ author: id }).success).toBe(false);
  });
  it("rejects an empty update and an unchosen community", () => {
    expect(updatePostSchema.safeParse({}).success).toBe(false);
    expect(createPostSchema.safeParse(postInput("")).error?.issues[0].path).toEqual(["communityId"]);
    expect(createPostSchema.safeParse(postInput("")).error?.issues[0].message).toBe("Choose a community");
  });
});

describe("profile input", () => {
  it("only accepts web links", () => {
    expect(updateProfileSchema.safeParse({ ...profile, website: "https://example.com" }).success).toBe(true);
    expect(updateProfileSchema.safeParse({ ...profile, website: "javascript:alert(1)" }).success).toBe(false);
  });
  it("can't be used to change role", () => {
    expect(updateProfileSchema.safeParse({ ...profile, role: "admin" }).success).toBe(false);
  });
});

describe("page parameters", () => {
  it("drops invalid values and keeps valid ones", () => {
    const query = parsePageParams(listPostsSchema, { page: "abc", limit: "9999", topic: "react", sort: "sideways" });
    expect(query).toMatchObject({ page: 1, limit: 10, topic: "react", sort: "newest" });
  });
});

describe("post-sign-in destination", () => {
  it("never leaves the site", () => {
    expect(safeCallback("/create")).toBe("/create");
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", undefined]) {
      expect(safeCallback(bad)).toBe("/dashboard");
    }
  });
});
