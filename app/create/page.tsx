import type { Metadata } from "next";
import { PostForm } from "@/components/posts/post-form";
import { PageHeader } from "@/components/ui/page-header";
import { listCommunityOptions } from "@/lib/services/communities";
import { requirePageUser } from "@/lib/session";

export const metadata: Metadata = { title: "Write a post" };

export default async function CreatePage() {
  await requirePageUser("/create");
  return (
    <>
      <PageHeader title="Write a post">Drafts are visible only to you until you publish.</PageHeader>
      <PostForm communities={await listCommunityOptions()} />
    </>
  );
}
