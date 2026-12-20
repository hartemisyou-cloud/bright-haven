import { createFileRoute, Link, Outlet } from "@tanstack/react-router";

import { getAdminAccess } from "@/lib/admin.functions";

// The admin area. The role is checked on the server here for the page, and again inside
// every admin server function for the data.
export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    try {
      return { isAdmin: (await getAdminAccess()).admin };
    } catch {
      return { isAdmin: false };
    }
  },
  head: () => ({
    meta: [
      { title: "Admin — Bright Haven" },
      { name: "description", content: "Bright Haven administration." },
      { property: "og:title", content: "Admin — Bright Haven" },
      { property: "og:description", content: "Bright Haven administration." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

const tab =
  "whitespace-nowrap border-b-2 border-transparent px-1 py-2 text-sm text-foreground/75 hover:text-foreground data-[status=active]:border-brand data-[status=active]:text-foreground";

function AdminLayout() {
  const { isAdmin } = Route.useRouteContext();
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
        <h1 className="text-4xl font-medium">Admin access only</h1>
        <p className="mt-3 text-muted-foreground">
          Your account does not have the admin role. Nobody is an admin by default; the role has to be granted to an
          account by the shop owner.
        </p>
        <Link to="/account" className="mt-6 inline-block underline decoration-brand decoration-2 underline-offset-4">
          My Account
        </Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <p className="kicker text-brand-ink">Admin</p>
      <nav aria-label="Admin sections" className="mt-2 flex gap-5 overflow-x-auto border-b">
        <Link to="/admin" activeOptions={{ exact: true }} className={tab}>
          Status
        </Link>
        <Link to="/admin/products" className={tab}>
          Products &amp; files
        </Link>
        <Link to="/admin/orders" className={tab}>
          Orders
        </Link>
        <Link to="/admin/customers" className={tab}>
          Customers &amp; deliveries
        </Link>
        <Link to="/admin/support" className={tab}>
          Support
        </Link>
        <Link to="/admin/policies" className={tab}>
          Policies
        </Link>
        <Link to="/admin/settings" className={tab}>
          Company
        </Link>
        <Link to="/admin/system" className={tab}>
          Emails &amp; events
        </Link>
      </nav>
      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  );
}
