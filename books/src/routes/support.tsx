import { createFileRoute, redirect } from "@tanstack/react-router";

// The old Support page moved to Contact Us.
export const Route = createFileRoute("/support")({
  beforeLoad: () => {
    throw redirect({ to: "/contact", statusCode: 301 });
  },
});
