import "server-only";
import type { z } from "zod";
import type { siteSearchSchema } from "@/schemas/query";
import { listCommunities } from "./communities";
import { listPosts } from "./posts";
import { listDevelopers } from "./users";

/** Blogs are paginated; the other two show their best few and link to a full list. */
export async function searchSite({ q, page, limit }: z.output<typeof siteSearchSchema>) {
  const [posts, communities, developers] = await Promise.all([
    listPosts({ search: q, page, limit, sort: "newest" }),
    listCommunities({ search: q, page: 1, limit: 4 }),
    listDevelopers({ search: q, page: 1, limit: 4 }),
  ]);
  return { posts, communities, developers };
}
