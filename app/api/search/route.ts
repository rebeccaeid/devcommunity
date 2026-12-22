import { readQuery, route } from "@/lib/http";
import { searchSite } from "@/lib/services/search";
import { siteSearchSchema } from "@/schemas/query";

export const GET = route(async (request: Request) =>
  Response.json(await searchSite(readQuery(request, siteSearchSchema))),
);
