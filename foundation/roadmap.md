# Roadmap

## Neutral checkout wording
- [x] Replace every visitor-facing payment disclosure with "Secure checkout · SSL encrypted" in all 18 languages, with no provider named
- [x] Version the translation caches so stored wording cannot restore the old provider claim; verify drawer, footer and legal pages at 1440

## Owner-confirmed full-refund policy
- [x] Align campaign notice, refund policy and terms with owner-confirmed full refunds, without absolute security claims or payment changes
- [x] Verify policy conditions and drawer/legal pages with external services blocked; 30 tests passed, automatic build OK; commit without publishing

## Zach and donation-panel reference match
- [x] Transfer the newly restored reference cover to Zach's cover, first gallery position and organizer; verified loaded at 1440/390 without dead-host requests
- [x] Restore Zach's missing hospital gallery photo and exact documented creation timestamp; preserve story, totals and donations (original cover remains unavailable, HTTP 404)
- [x] Match the indicated panel's appearance with accurate payment/refund wording; verify desktop/mobile without provider events (1440/390 checked; 491 tests passed; automatic build OK)

## Owner-confirmed backup donations
- [x] Restore literal donation lists from the reference backup without generated samples or payment changes
- [x] Verify Henry and catalog regressions with isolated desktop/mobile checks (489 tests passed; automatic build OK)

- [x] Recuperar fotos ainda ausentes das campanhas correspondentes no Hope Human Foundation (Lilly)
- [x] Conferir as fotos recuperadas e informar as campanhas atendidas (177 fotos existentes verificadas; Lilly conferida no computador e celular)

- [x] Recuperar as fotos das 13 campanhas GoFundMe com links documentados (38 fotos originais)
- [x] Verificar as fotos no site e informar quais campanhas foram restauradas

- [x] Add Wyatt’s source-backed campaign with uploaded photo and homepage placement
- [x] Verify Wyatt’s page, photo, source totals and donation display without publishing

- [x] Check duplicates and import the stage 4 cancer (USD 6,280 raised), Nathan and second heart surgery (USD 4,920 raised) source campaigns
- [x] Include new owner imports on the homepage and verify photos, campaign pages and focused tests without publishing or external events

- [x] Import the girls necessities campaign with USD 4,350 raised and source photos/story/donations
- [x] Show all owner-imported campaigns on the homepage without fixed-preview truncation
- [x] Verify homepage coverage, new campaign, photos and focused tests without publishing or external events

- [x] Import Grayson (USD 20,000 goal), Deontae (USD 89,820 raised / USD 120,000 goal), and baby Gio from their sources
- [x] Verify the three campaign pages, photos, donation displays and focused tests without publishing or external events

- [x] Add Victoria's source-backed safe-housing campaign with USD 6,000 goal
- [x] Verify campaign, source photos and focused tests without publishing or sending external events

- [x] Add Grace Connolly's source-backed campaign with USD 44,950 raised
- [x] Verify campaign page, photos and donor records without publishing

- [x] Remove walk-again donor rows and messages while preserving goal and raised totals; verify without publishing

- [x] Add the source-backed Kids Hope Uganda campaign with USD 10,000 goal
- [x] Validate campaign photo, page and focused tests without publishing

- [x] Import the five public OnCrowdr walk-again donations in NGN with blank unavailable dates; source exposes no messages
- [x] Validate donor display and focused tests without publishing

- [x] Add the OnCrowdr walk-again campaign with USD 15,000 goal and USD 2,370 raised
- [x] Validate its source photo, campaign page and focused tests without publishing

- [x] Restore Lilly's six source-displayed donor rows with blank unavailable dates and set USD 1,930 raised

- [x] Add Lilly's source-backed campaign with USD 5,370 raised and homepage placement
- [x] Validate Lilly's photos, campaign page and focused tests without publication or external events

- [x] Add Adrián's source-backed campaign in Spanish and place it on the homepage
- [x] Validate source photos, Spanish campaign/donation display and focused tests without publishing

- [x] Remove Louis's indicated final paragraph and import the nine available PayPal donor rows, excluding the donation of 1
- [x] Validate Louis's donor display and focused tests without publication or external events

- [x] Add Louis's English Health campaign, source photo and source note
- [x] Tailor Louis's page/card/drawer copy and homepage placement without changing checkout
- [x] Validate Louis's discovery, photo, drawer and focused tests; leave unpublished

- [x] Adicionar campanha Jessica com US$ 4.800 arrecadados usando dados e foto da fonte
- [x] Verificar a página e testes sem publicar nem enviar eventos externos

- [x] Formatar datas ISO de doações no formato relativo, preservando registros e valores reais (sem valores aleatórios)

- [x] Adicionar campanha Chuffed de recuperação após tragédia usando a foto enviada na campanha e no criador
- [x] Verificar dados, fotos e página local sem publicar nem enviar eventos

- [x] Corrigir captura resiliente, macros inválidas e preservação de query/hash
- [x] Adicionar registro privado contexto-only best-effort sem alterar metadata Stripe
- [x] Verificar regressões e fluxo local isolado; não publicar (aguarda Hub + SQL)

- [x] Adicionar Venus com US$ 25.550, Mohammed com US$ 12.720 e campanha da mãe com US$ 12.490
- [x] Colocar as três campanhas na página inicial
- [x] Verificar fotos, páginas e valores sem publicar nem criar pagamentos

- [x] Adicionar campanha de substituição da prótese a partir da página fornecida
- [x] Adicionar campanha Talia com US$ 4.320 arrecadados
- [x] Verificar páginas, imagens e testes das duas campanhas sem publicar

- [x] Adicionar campanha Andrew com US$ 6.306 arrecadados, a partir da página fornecida
- [x] Adicionar campanha save-life-6kvgb a partir da página fornecida
- [x] Verificar ambas as páginas e os dados importados, sem publicar

- [x] Campanha Gaza (Wafaa) — "Help my children survive in Gaza"
- [x] Campanha Nicole — mãe solteira lutando contra o câncer (PayPal source)
- [x] Campanha Ángel (GoFundMe MX) — leucemia + próteses de braços
- [x] Campanha Atticus & Athena (GoFundMe) — HLHS, nova casa
- [x] Usar o símbolo Heart United como imagem canônica dos produtos no Stripe Checkout
- [x] Ocultar Updates apenas na campanha Melissa
- [x] Verificar datas de doadores nas 81 campanhas — textos estáticos/mock; 410 entradas em ordem, sem alterar datas

## Public integrity correction (base 80cc1c5)
- [x] Suppress unverified campaign facts and remove fictional enrichment across all public surfaces
- [x] Preserve recovered assets and add shared unavailable-photo fallback
- [x] Run isolated regressions and intercepted desktop/mobile flows; record results and commit once without publishing

## Follow-up original media recovery
- [x] Final narrative attribution, single-payment terms and inactive donation-field cleanup; validate without external events or publication
- [x] Recover and validate 16 size-compatible originals and 11 corresponding source replacements; preserve earlier 39 assets and unavailable originals
- [x] Remove remaining footer transfer claims and invalidate stale translations; check auxiliary sample amounts
- [x] Run isolated desktop/mobile and regression checks, document gaps and commit without publication or external payment/tracking

## Visual restoration — restaurar-visual-apoio
- [x] Restore source-attributed campaign history and original visual panels without changing payment/tracking flows
- [x] Verify Wyatt, Girls and a campaign without provenance at 1440/390; run isolated smoke and suite
- [x] Record verified counts, gaps, files and review-branch commit; do not publish

## Final documented-history correction — base 280fe472
- [x] Copy only documented literal donations/dates from immutable source imports; verify 13 campaigns/104 donations
- [x] Reserve tablet space for David's pill; verify 390/768/1440 without external providers
- [x] Run focused regression tests, check automatic build, update restoration report and commit on review branch

## Brand address and footer cleanup
- [x] Point canonical, og:url/og:image, JSON-LD, sitemap and robots at https://www.mrs-care.org
- [x] Remove the VETS FOR VETS footer line and address/EIN disclosure per owner's choice (493 tests passed; automatic build OK; commit e3a8203)

## Central checkout orchestrator
- [x] Add no-referrer policy and central checkout attempt with validated configuration, idempotent retries and unchanged Stripe fallback
- [x] Document the central contract and verify mocked success/retry/fallback flows without real provider calls (501 tests passed; automatic build OK)
- [x] Commit the integration and request publication; CENTRAL_CHECKOUT_KEY remains a user-supplied secret
- [x] Use the store's US$1 MRS-DONATION variant with quantity 5–999; bypass central above US$999 (502 tests passed; automatic build OK)
- [x] Remove the direct Stripe checkout, webhook and return-page verification; checkout runs only through the Shopify central
- [x] Replace all visitor-facing Stripe wording with neutral secure-checkout copy; no JSX/TSX production occurrences remain (13 focused tests passed)

## Bright Haven visual identity
- [x] Apply the owner's palette, Fraunces/Instrument Sans and the uploaded logo/favicon
- [x] Rename visible brand text from MRS Care to Bright Haven Foundation (email/domain/legal entity unchanged)
