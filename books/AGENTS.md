<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project architecture
- Keep the TanStack Start file-based router and shared root shell so future pages integrate with the supported stack.
- Catalogue reads go through `src/lib/catalog.server.ts` (publishable-key client, published products only) via the server functions in `catalog.functions.ts`; routes return that data from their loader and read it with `Route.useLoaderData()`. Why: there is no SSR query dehydration, so `useSuspenseQuery` would refetch on hydration.
- Never put `products.editorial.front/back` in page or loader data; images load from `/api/public/covers/$sku/$side`. Why: covers may be multi-megabyte `data:` URIs.
- Pure catalogue rules (price format, filters, sort, bag add/remove) live in `src/lib/catalog.ts` and are tested in `src/test/catalog.test.ts`.
- One auth listener (`AuthProvider` in `src/hooks/use-auth.tsx`, mounted in `__root.tsx`) and one bag (`CartProvider` in `src/hooks/use-cart.tsx`: device storage when signed out, `cart_items` when signed in, merged at sign-in). Why: extra listeners thrash the router and cache.
- Signed-in pages live under `src/routes/_authenticated/`. `public.book_assets` is service-role only: never query it from the browser or expose it through a public route.
- `orders`, `order_items` and `library_items` are read-only for customers; only server code with verified payment may write them.
- Colours, fonts and the per-subject cover palettes (`data-tone`) are tokens in `src/styles.css`; components use those tokens only.
- Money rules are pure modules with tests: `checkout-rules.ts` (what may be bought), `payment-rules.ts` (capture checks, forward-only order status), `fulfilment.ts` (`reconcileOrder`), `webhook.ts`. Server I/O lives in the matching `*.server.ts`. Why: they are tested with in-memory fakes, never against live data.
- Every Stripe event, replay and manual re-check goes through `reconcileOrder`, which reads the truth from Stripe. Never grant, revoke or change an order's status from an event payload. Why: events arrive late, twice and out of order.
- Licences are granted and revoked only by the SQL routines `fulfil_order` and `apply_order_refund`. Why: one idempotent transaction.
- `classifyStripeKey` in `config.server.ts` refuses live keys; checkout, webhook and refunds all depend on it. Do not add another way to read the Stripe key.
- Secrets are read in `config.server.ts` only; the browser and `/admin` receive status text, never values.
- Admin server functions use the `requireAdmin` middleware (`admin-auth.ts`) and then `supabaseAdmin`; no admin RLS policies. Why: one authorisation path, checked with the caller's session.
- Emails go through `email_outbox` (`email.server.ts`); never call Resend directly and never mark a row sent without Resend accepting it.
- Policy text lives in the `policies` table with `{{tokens}}` filled from `merchant_settings` (`fillTokens` in `site.ts`); checkout consent wording lives in `consent.ts` and its version must change with the wording.
- Order and order-item snapshot columns are immutable (DB triggers); store new facts in new columns.
- Setup, webhook events and what is still untested: `docs/PAYMENTS-SETUP.md`; latest audit: `docs/TEST-REPORT.md`.

- Categories come from `categories` through the root Site loader; keep used names stable and move products explicitly. Why: administration must not rewrite the original catalogue implicitly.
- New orders capture merchant details and full policy bodies in immutable `contract_snapshot`; receipt emails include those texts. Why: links to current policies are not durable copies of purchase conditions.
- Use `publish_policy`, `replace_kit_members` and `record_download` for their writes. Why: each set of related records must commit or fail together.
- Download routes verify the bearer session matches the token owner before claiming it. The library fetches privately and uses `file-delivery.ts` from a separate Save click. Why: copied links must not bypass sign-in, and mobile downloads need fresh user activation.
