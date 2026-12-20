import { createMiddleware } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Every admin server function passes through here: the caller must be signed in and hold the
// admin role in user_roles, checked with their own session. Nobody is an admin by default.
export const requireAdmin = createMiddleware({ type: "function" })
  .middleware([requireSupabaseAuth])
  .server(async ({ next, context }) => {
    const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (error || data !== true) throw new Error("Forbidden: admin role required");
    return next({ context: { adminId: context.userId } });
  });
