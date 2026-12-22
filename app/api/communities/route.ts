import { readQuery, route } from "@/lib/http";
import { listCommunities } from "@/lib/services/communities";
import { listCommunitiesSchema } from "@/schemas/query";

export const GET = route(async (request: Request) =>
  Response.json(await listCommunities(readQuery(request, listCommunitiesSchema))),
);
