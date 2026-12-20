import { queryOptions } from "@tanstack/react-query";

import { getCatalog, getProductDetail } from "./catalog.functions";

export const catalogQueryOptions = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getCatalog(),
  staleTime: 60_000,
});

export const productDetailQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["product-detail", slug],
    queryFn: () => getProductDetail({ data: { slug } }),
    staleTime: 60_000,
  });
