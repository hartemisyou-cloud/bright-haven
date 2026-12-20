# Bright Haven

Dois projetos **independentes** da Free Wings, com o mesmo padrão de isolamento:
a Stripe só conhece a livraria — nunca vê o site de doação, o nome da campanha
da Meta, nem os UTMs originais.

| App | Papel | Domínio |
| --- | --- | --- |
| `foundation/` | Site de doação — **Bright Haven Foundation** | brighthavenfoundation.org |
| `books/` | Livraria/central + checkout Stripe — **Bright Haven Books** | brighthaven-us.com |

## Como funciona o isolamento

1. O tráfego chega no site de doação (`foundation`) com UTMs/`fbclid`.
2. A foundation grava o snapshot de atribuição e **fbc** (`fb.1.<firstView>.<fbclid>`)
   antes de abrir o checkout — que nasce da livraria, não do site de doação.
3. A Stripe recebe apenas metadados da livraria (`digital_delivery`, SKU do
   livro, valores em USD) — nem `campaign_slug`, nem "doação/donate", nem UTMs.
4. A Meta recebe a compra via CAPI (events API) a partir do backend da
   livraria; a foundation não fala com a Meta diretamente no checkout.

## Stack

- TanStack Start + React 19 + Tailwind 4 (bun como runtime/PackageManager)
- Vite + `@lovable.dev/vite-tanstack-config` (preset detectado automaticamente — Vercel)
- Vitest (testes) + ESLint
- Supabase (Lovable Cloud) + Stripe (conta nova, dedicada ao Bright Haven)

## Rodar localmente

```sh
bun install          # em cada app (foundation/ e books/)
bun run dev          # dev server
bun run test         # testes
bun run build        # build de produção (.output/)
```

## Variáveis de ambiente (produção, na Vercel)

**books/**: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`,
`EMAIL_FROM`, `SITE_URL`, `LOVABLE_SITE_URL`, `LOVABLE_DB_MIGRATION_URL`,
`VITE_SUPABASE_PROJECT_ID`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL`

**foundation/**: `CENTRAL_URL`, `CENTRAL_CHECKOUT_KEY` (+ presets de campanha),
`META_CAPI_ACCESS_TOKEN` e pixel id da conta Bright Haven.

## Deploy

Cada app é um projeto Vercel próprio (`bright-haven-foundation` e
`bright-haven-books`), linkado pelo CLI:

```sh
bunx vercel link --yes --project bright-haven-<app> --scope hartemis1
bunx vercel --prod --yes
```

Domínios Dynadot apontam para os projetos na Vercel (configurar por último).
