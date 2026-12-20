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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
- Owner-confirmed literal backup donations live in a separate ID catalog and supplement donation lists only; exclude generators, shared samples, messages, inferred dates and unverified aggregate totals to preserve provenance without changing payments.
- Imported campaign media uses lovable-assets JSON pointers; keep raw downloads outside the repository to avoid adding binary source assets.
- Resolve imported campaign asset pointers against their owning project's reachable Lovable host, retaining the legacy host for unmigrated pointers, so recovered photos work in preview and external deployments; page image metadata must resolve relative or absolute URLs correctly.
- Campaigns without a source-published deadline use daysLeft = -1; omit the deadline rather than inventing a duration or marking the campaign ended.
- Format ISO donation timestamps through the shared donor-time formatter after hydration; retain source records and legacy labels to avoid altering donation history or SSR mismatches.
- Imported donor rows retain original currencies and amounts; use the shared donor-amount formatter for all badges, with an explicit documented reference rate for requested USD conversions rather than relabeling foreign amounts.
- Public campaign surfaces use the explicit PublicCampaign allowlist, never legacy financial/history/status fields; enrichment is removed; validated GoFundMe snapshots live in a separate explicit ID catalog with immediate platform/date attribution, source links, original currencies and no payment-state mutation.
- Keep imported narrative sanitization and explicit source-note URLs in the shared campaign-narrative module; attribute original accounts separately from checkout actions and omit historical receipts or conflicting fundraising targets without mutating archival records.
- CampaignImage handles all campaign media with a browser-session failure cache and skips the known dead legacy host; preserve original pointers for later byte recovery and omit unavailable social images.
- Keep footer payment disclosures in local language copy outside machine translation; version translation caches when unsupported public claims are removed, so cached translations cannot restore them.
- Resolve narrow campaign-specific presentation overrides through the shared campaign-copy selector; page, card and drawer must agree without changing checkout behavior. Beneficiary relationships are optional when no source verifies them.
- Keep homepage campaign eligibility and ordering in the shared homepage selector; uncapped owner imports prevent preview limits from hiding requested campaigns.
- Keep attribution fallback and its monotonic snapshot version on the browser window; read both stores by validated version (session wins ties), never export the internal version, validate raw templates before sanitizing, and preserve allowlisted search strings; this survives partial storage failures without SSR sharing or ID coercion.
- Campaign registration is fail-closed before central checkout; context-only registration is a single short best-effort signed request whose private alias never reaches checkout, so old Hub failures cannot block unattributed donations.
- Initialize language centrally in LanguageProvider without geolocation requests; explicit visitor translation remains available without changing campaign/payment modules.
- Keep public refund commitments in the shared policy configuration used by campaign copy and legal pages; this prevents conflicting notices without adding automatic payment actions.
- Checkout is Shopify-only via the Central de Checkouts (CENTRAL_URL + CENTRAL_CHECKOUT_KEY); only the six ticket presets are sellable, missing config returns 503 and there is no Stripe fallback, by owner decision.
