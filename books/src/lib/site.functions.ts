import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fetchPolicy, fetchSite } from "./site.server";

export const getSite = createServerFn({ method: "GET" }).handler(async () => fetchSite());

export const getPolicy = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().regex(/^[a-z0-9-]{1,60}$/) }).parse(d))
  .handler(async ({ data }) => fetchPolicy(data.slug));
