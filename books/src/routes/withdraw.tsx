import { createFileRoute, Link } from "@tanstack/react-router";

import { WithdrawalForm } from "@/components/site/SupportForms";

const DESCRIPTION = "Withdraw from a Bright Haven purchase within 14 days: give your name, order and email, and confirm.";

export const Route = createFileRoute("/withdraw")({
  head: () => ({
    meta: [
      { title: "Withdraw from contract here — Bright Haven" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Withdraw from contract here — Bright Haven" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Withdraw,
});

function Withdraw() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="kicker text-brand-ink">Your rights</p>
      <h1 className="mt-2 text-4xl font-medium sm:text-5xl">Withdraw from contract here</h1>
      <div className="mt-5 max-w-prose space-y-4 leading-relaxed text-foreground/90">
        <p>
          If you are a consumer living in the European Union or the United Kingdom, you can withdraw from a purchase
          within 14 days without giving a reason. Each title is considered separately: downloading one title does not
          affect the titles you have not downloaded. No request is refused automatically; a person reads it and replies
          in writing.
        </p>
        <p>
          Fill in the form and press Confirm withdrawal. We record your statement with the date and time and give you
          a reference. You do not need an account to use this form, and using it does not affect any other right you
          have. The details are in the{" "}
          <Link to="/policies/$slug" params={{ slug: "refunds" }} className="underline decoration-brand decoration-2 underline-offset-4">
            Refund &amp; Cancellation Policy
          </Link>
          .
        </p>
      </div>
      <WithdrawalForm />
    </div>
  );
}
