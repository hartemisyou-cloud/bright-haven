"""Full-site flow check against the local dev server. All external services are
intercepted: no Stripe session, payment, or Meta event leaves the machine.
Run: python3 e2e/full_site_flow.py  (dev server on http://localhost:8080)"""
import asyncio, json, os, re, sys
from playwright.async_api import async_playwright

BASE = os.environ.get("BASE", "http://localhost:8080")
OUT = os.environ.get("OUT", "/tmp/browser/full")
LILAH = "help-lilah-fight-rare-brain-cancer"
results = []

def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""))

async def new_page(browser, mobile=False):
    ctx = await browser.new_context(viewport={"width": 390, "height": 844} if mobile else {"width": 1280, "height": 1800},
                                    is_mobile=mobile, has_touch=mobile)
    page = await ctx.new_page()
    log = {"capi": [], "checkout": [], "external": [], "status_calls": 0}
    async def block_external(route):
        log["external"].append(route.request.url.split("?")[0]); await route.abort()
    for pat in ["**/connect.facebook.net/**", "**/www.facebook.com/**", "**/graph.facebook.com/**", "**/api.stripe.com/**"]:
        await page.route(pat, block_external)
    async def capi(route):
        log["capi"].append(json.loads(route.request.post_data or "{}")); await route.fulfill(json={"ok": True})
    await page.route("**/api/public/meta-capi", capi)
    async def stripe_page(route):
        await route.fulfill(content_type="text/html", body="<h1>MOCK STRIPE CHECKOUT</h1>")
    await page.route("https://checkout.stripe.com/**", stripe_page)
    return ctx, page, log

def set_checkout(page, log, responses):
    async def h(route):
        log["checkout"].append(json.loads(route.request.post_data or "{}"))
        status, body = responses[min(len(log["checkout"]) - 1, len(responses) - 1)]
        await asyncio.sleep(0.4)
        await route.fulfill(status=status, json=body)
    return page.route("**/api/create-checkout-session", h)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)

        # 1. Direct navigation to every page
        ctx, page, log = await new_page(b)
        for path in ["/", "/campaigns", "/campaigns?category=Health", f"/campaigns/{LILAH}", "/about", "/contact", "/causes",
                     "/events", "/blog", "/most-loved", "/help-center", "/privacy", "/terms", "/refund-policy",
                     "/start/yourself", "/start/family", "/start/business", "/donation/cancelled"]:
            r = await page.goto(BASE + path, wait_until="domcontentloaded")
            check(f"direct nav {path}", r and r.status == 200, str(r.status if r else None))
        r = await page.goto(BASE + "/this-page-does-not-exist", wait_until="domcontentloaded")
        body = await page.inner_text("body")
        check("404 page", r.status == 404 or "not found" in body.lower(), f"status {r.status}")
        r = await page.goto(BASE + "/campaigns/unknown-campaign-xyz", wait_until="domcontentloaded")
        check("unknown campaign handled", r.status in (404, 200) and "no longer here" in (await page.inner_text("body")).lower(), f"status {r.status}")
        await ctx.close()

        # 2. Home → campaign card, listing search/category
        ctx, page, log = await new_page(b)
        await page.goto(BASE + "/?utm_source=e2e_src&utm_medium=e2e_med&utm_campaign=e2e_camp&fbclid=E2EFBCLID", wait_until="networkidle")
        cards = page.locator('a[href^="/campaigns/"]')
        n = await cards.count()
        check("home campaign links", n > 3, f"{n} links")
        hrefs = {await cards.nth(i).get_attribute("href") for i in range(n)}
        check("home links to Melissa first-section campaign", "/campaigns/support-melissas-fight-against-cancer" in hrefs)
        await page.goto(BASE + "/campaigns", wait_until="networkidle")
        before = await page.locator('a[href^="/campaigns/"]').count()
        await page.get_by_placeholder("Search campaigns...").fill("Lilah")
        await page.wait_for_timeout(500)
        after = await page.locator('a[href^="/campaigns/"]').count()
        check("listing search filters", 0 < after < before, f"{before} → {after}")
        await page.get_by_placeholder("Search campaigns...").fill("zzzz-no-match")
        await page.wait_for_timeout(400)
        check("search empty state", "Broaden your search" in await page.inner_text("body"))
        await page.goto(BASE + "/campaigns?category=Health", wait_until="networkidle")
        check("category filter page", await page.locator('a[href^="/campaigns/"]').count() > 0)

        # 3. Campaign page → ViewContent; drawer; double click → one checkout; attribution continuity
        await set_checkout(page, log, [(200, {"url": "https://checkout.stripe.com/c/pay/cs_test_mock"})])
        await page.goto(BASE + f"/campaigns/{LILAH}?utm_content=e2e_content", wait_until="networkidle")
        await page.wait_for_timeout(800)
        names = [e.get("eventName") for e in log["capi"]]
        check("PageView + ViewContent via CAPI (intercepted)", "PageView" in names and "ViewContent" in names, ",".join(names))
        check("$3 temp preset visible on Lilah", await page.get_by_text("Teste temporário").count() > 0 or "$3" in await page.inner_text("body"))
        await page.get_by_role("button", name=re.compile(r"Donate \$\d+.*save a life")).first.click()
        footer = page.get_by_role("dialog").get_by_role("button", name=re.compile(r"^Donate \$\d+"))
        await footer.wait_for()
        await page.screenshot(path=f"{OUT}/drawer.png")
        await footer.dblclick()
        await page.wait_for_url("https://checkout.stripe.com/**", timeout=8000)
        check("double click → exactly one checkout POST", len(log["checkout"]) == 1, f"{len(log['checkout'])} POSTs")
        body = log["checkout"][0]
        a = body.get("attribution", {})
        check("checkout body campaign/amount", body.get("campaignId") == LILAH and isinstance(body.get("amount"), int), json.dumps({k: body[k] for k in ("campaignId", "amount")}))
        check("UTMs carried home → campaign → checkout", a.get("utm_source") == "e2e_src" and a.get("utm_campaign") == "e2e_camp" and a.get("utm_content") == "e2e_content")
        check("fbclid + fbc carried", a.get("fbclid") == "E2EFBCLID" and str(a.get("fbc", "")).endswith("E2EFBCLID"), a.get("fbc", ""))
        check("no name/email/message in checkout body", set(body) <= {"campaignId", "amount", "attribution"})
        names = [e.get("eventName") for e in log["capi"]]
        check("InitiateCheckout sent, no Purchase/Donate", "InitiateCheckout" in names and not {"Purchase", "Donate"} & set(names), ",".join(names))
        check("redirected to (mock) Stripe hosted checkout", page.url.startswith("https://checkout.stripe.com/"))
        await ctx.close()

        # 4. Server error then retry; presets on non-Lilah have no $3
        ctx, page, log = await new_page(b)
        await set_checkout(page, log, [(400, {"error": "Invalid amount or campaign"}), (200, {"url": "https://checkout.stripe.com/c/pay/cs_test_retry"})])
        await page.goto(BASE + "/campaigns/support-melissas-fight-against-cancer", wait_until="networkidle")
        check("no $3 preset off-Lilah", await page.get_by_text("Teste temporário").count() == 0)
        await page.get_by_role("button", name=re.compile(r"Donate \$\d+.*save a life")).first.click()
        footer = page.get_by_role("dialog").get_by_role("button", name=re.compile(r"^Donate \$\d+"))
        await footer.click()
        await page.get_by_text("Invalid amount or campaign").wait_for(timeout=5000)
        check("error shown, drawer stays open", await footer.is_enabled())
        await page.screenshot(path=f"{OUT}/error.png")
        await footer.click()
        await page.wait_for_url("https://checkout.stripe.com/**", timeout=8000)
        check("retry after error succeeds", len(log["checkout"]) == 2)
        # Back from Stripe (bfcache or reload) → Donate usable again
        await page.go_back(wait_until="domcontentloaded"); await page.wait_for_timeout(800)
        await page.get_by_role("button", name=re.compile(r"Donate \$\d+.*save a life")).first.click()
        footer = page.get_by_role("dialog").get_by_role("button", name=re.compile(r"^Donate \$\d+"))
        check("after back from Stripe, Donate enabled", await footer.is_enabled())
        await ctx.close()

        # 5. Return pages (donation-status mocked in browser; server logic is unit-tested)
        ctx, page, log = await new_page(b)
        state = {"v": None}
        async def status(route):
            log["status_calls"] += 1; await route.fulfill(json=state["v"], headers={"cache-control": "no-store"})
        await page.route("**/api/donation-status**", status)
        SID = "cs_test_a1E2Emock0000000000"
        cases = [({"state": "confirmed", "amount": 20, "currency": "usd", "campaignId": LILAH}, "Thank you!", "amount=99999"),
                 ({"state": "not_confirmed"}, "Donation not confirmed", "amount=500"),
                 ({"state": "pending"}, "Payment processing", "")]
        for resp, text, extra in cases:
            state["v"] = resp
            await page.goto(BASE + f"/donation/success?session_id={SID}&{extra}", wait_until="domcontentloaded")
            await page.get_by_text(text).first.wait_for(timeout=8000)
            bt = await page.inner_text("body")
            if resp["state"] == "confirmed":
                check("paid → confirmed shows Stripe amount, ignores forged URL amount", "$20" in bt and "99,999" not in bt and "99999" not in bt)
            else:
                check(f"{resp['state']} state rendered", True)
        await page.goto(BASE + "/donation/success?amount=500&campaign_id=cmp_forged", wait_until="domcontentloaded")
        await page.get_by_text("Donation not confirmed").wait_for(timeout=5000)
        check("forged link without session_id → not confirmed", "$500" not in await page.inner_text("body"))
        names = [e.get("eventName") for e in log["capi"]]
        check("return pages send no Purchase/Donate", not {"Purchase", "Donate"} & set(names), ",".join(names))
        await page.goto(BASE + f"/donation/cancelled?campaign_id=cmp_0000", wait_until="networkidle")
        check("cancelled page (unknown code) renders without error", len((await page.inner_text("body")).strip()) > 50 and "went wrong" not in (await page.inner_text("body")).lower())
        await ctx.close()

        # 6. Contact form: submits nothing
        ctx, page, log = await new_page(b)
        posts = []
        page.on("request", lambda r: posts.append(r.url) if r.method == "POST" and "meta-capi" not in r.url else None)
        await page.goto(BASE + "/contact", wait_until="networkidle")
        for inp in await page.locator("main form").first.locator("input, textarea").all():
            t = await inp.get_attribute("type") or "text"
            await inp.fill("e2e@example.com" if t == "email" else "E2E test")
        await page.locator("main form").first.get_by_role("button", name="Send").click()
        await page.wait_for_timeout(600)
        check("contact shows sent with zero POSTs (no backend)", await page.get_by_role("button", name="Send another").count() == 1 and not posts, f"posts={posts}")
        names = [e.get("eventName") for e in log["capi"]]
        check("contact fires no Contact/Lead", not {"Contact", "Lead"} & set(names))
        await ctx.close()

        # 7. Mobile drawer
        ctx, page, log = await new_page(b, mobile=True)
        await set_checkout(page, log, [(200, {"url": "https://checkout.stripe.com/c/pay/cs_test_mobile"})])
        await page.goto(BASE + f"/campaigns/{LILAH}", wait_until="networkidle")
        await page.get_by_role("button", name=re.compile(r"^Donate")).last.click()
        footer = page.get_by_role("dialog").get_by_role("button", name=re.compile(r"^Donate \$\d+"))
        await footer.wait_for()
        await page.screenshot(path=f"{OUT}/mobile-drawer.png")
        await footer.click()
        await page.wait_for_url("https://checkout.stripe.com/**", timeout=8000)
        check("mobile drawer → checkout", len(log["checkout"]) == 1)
        await ctx.close()
        await b.close()

    failed = [r for r in results if not r[1]]
    print(f"\nTOTAL {len(results)}  PASS {len(results)-len(failed)}  FAIL {len(failed)}")
    sys.exit(1 if failed else 0)

asyncio.run(main())
