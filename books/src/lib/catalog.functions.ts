import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fetchCatalog, fetchProductDetail } from "./catalog.server";

export const getCatalog = createServerFn({ method: "GET" }).handler(async () => fetchCatalog());

export const getProductDetail = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => fetchProductDetail(data.slug));
