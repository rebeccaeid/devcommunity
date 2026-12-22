import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { DeveloperCard } from "@/components/profile/developer-card";
import { buttonClass } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/states";
import { listDevelopers } from "@/lib/services/users";
import { listDevelopersSchema, parsePageParams } from "@/schemas/query";

export const metadata: Metadata = { title: "Developers" };

// Dynamic: search results depend on the request.
export default async function DevelopersPage({ searchParams }: PageProps<"/developers">) {
  const query = parsePageParams(listDevelopersSchema, await searchParams);
  const { items, page, totalPages } = await listDevelopers(query);
  return (
    <>
      <PageHeader title="Developers">Find people by name or by what they work with.</PageHeader>
      <Form action="/developers" className="mb-8 flex max-w-lg gap-3">
        <label htmlFor="developer-search" className="sr-only">Search developers</label>
        <input id="developer-search" key={query.search} name="search" type="search" defaultValue={query.search} placeholder="Name or skill" className={inputClass} />
        <button type="submit" className={buttonClass("secondary")}>Search</button>
      </Form>
      {items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((developer) => <DeveloperCard key={developer.id} developer={developer} />)}
        </div>
      ) : (
        <EmptyState title="No developers found" action={<Link href="/developers" className={buttonClass("secondary")}>Show everyone</Link>}>
          Try part of a name, or a skill such as “TypeScript”.
        </EmptyState>
      )}
      <Pagination path="/developers" params={{ search: query.search }} page={page} totalPages={totalPages} />
    </>
  );
}
