import { queryOptions } from "@tanstack/react-query";

import { getPolicy, getSite } from "./site.functions";

export const siteQueryOptions = queryOptions({
  queryKey: ["site"],
  queryFn: () => getSite(),
  staleTime: 60_000,
});

export const policyQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["policy", slug],
    queryFn: () => getPolicy({ data: { slug } }),
    staleTime: 60_000,
  });
