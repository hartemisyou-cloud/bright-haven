import { createFileRoute } from "@tanstack/react-router";

import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";
import { processEmailQueue } from "@/lib/email.server";

// Retries queued emails. Meant for a scheduler; the caller must present the cron secret.
export const Route = createFileRoute("/api/public/jobs/email-queue")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await authenticateCronRequest(request);
        if (denied) return denied;
        const result = await processEmailQueue(20);
        return Response.json(result);
      },
    },
  },
});
