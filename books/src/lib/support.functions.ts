import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { recordSupportRequest } from "./support.server";

const base = {
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  // Honeypot: real visitors never fill this field.
  website: z.string().max(0).optional(),
};

export const submitSupportRequest = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        ...base,
        kind: z.enum(["general", "access", "duplicate_charge", "defective_content", "cancellation", "privacy", "complaint"]),
        orderNumber: z.string().trim().max(20).regex(/^(RFO-[A-Za-z0-9]{10})?$/, "Order numbers look like RFO-XXXXXXXXXX"),
        message: z.string().trim().min(10).max(4000),
      })
      .parse(d),
  )
  .handler(async ({ data }) =>
    recordSupportRequest({ kind: data.kind, name: data.name, email: data.email, orderNumber: data.orderNumber, message: data.message }),
  );

export const submitWithdrawal = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        ...base,
        orderNumber: z.string().trim().regex(/^RFO-[A-Za-z0-9]{10}$/, "Order numbers look like RFO-XXXXXXXXXX"),
        summary: z.string().trim().max(2000),
        confirm: z.literal(true),
      })
      .parse(d),
  )
  .handler(async ({ data }) =>
    recordSupportRequest({ kind: "withdrawal", name: data.name, email: data.email, orderNumber: data.orderNumber, message: data.summary }),
  );
