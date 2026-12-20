"""Regression checks for the two DonationSheet protections. External calls intercepted.
1) same-tick double activation: two synchronous .click() calls in one task (React has
   not re-rendered `disabled` yet) must produce exactly one checkout POST.
2) bfcache restore: while a checkout request is in flight (submitting=true, Donate
   disabled), a pageshow event with persisted=true must re-enable Donate."""
import asyncio, re, sys
from playwright.async_api import async_playwright
BASE = "http://localhost:8080/campaigns/help-lilah-fight-rare-brain-cancer"
res = []
def check(n, ok, d=""): res.append(ok); print(("PASS " if ok else "FAIL ") + n + (f" — {d}" if d else ""))

async def open_drawer(b, hang):
    ctx = await b.new_context(viewport={"width": 1280, "height": 1800}); page = await ctx.new_page()
    for pat in ["**/connect.facebook.net/**", "**/facebook.com/**", "**/api.stripe.com/**"]:
        await page.route(pat, lambda r: r.abort())
    await page.route("**/api/public/meta-capi", lambda r: r.fulfill(json={"ok": True}))
    await page.route("https://checkout.stripe.com/**", lambda r: r.fulfill(body="mock", content_type="text/html"))
    posts = []
    async def co(route):
        posts.append(1)
        if hang: await asyncio.sleep(30)   # keep submitting=true
        await route.fulfill(json={"url": "https://checkout.stripe.com/c/pay/cs_test_mock"})
    await page.route("**/api/create-checkout-session", co)
    await page.goto(BASE, wait_until="networkidle")
    await page.get_by_role("button", name=re.compile(r"Donate \$\d+.*save a life")).first.click()
    btn = page.get_by_role("dialog").get_by_role("button", name=re.compile(r"^Donate \$\d+"))
    await btn.wait_for()
    await btn.evaluate("el => el.setAttribute('data-guard-test','1')")
    return ctx, page, page.locator("[data-guard-test]"), posts

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx, page, btn, posts = await open_drawer(b, hang=True)
        n = await page.evaluate("""() => { const el = document.querySelector('[data-guard-test]');
            el.click(); const disabledBetween = el.disabled; el.click(); return disabledBetween; }""")
        await page.wait_for_timeout(1000)
        check("same-tick double activation → 1 POST", len(posts) == 1, f"{len(posts)} POSTs; disabled between clicks={n}")
        await ctx.close()

        ctx, page, btn, posts = await open_drawer(b, hang=True)
        await btn.click(); await page.wait_for_timeout(500)
        dis = await btn.is_disabled()
        await page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}))")
        await page.wait_for_timeout(300)
        en = await btn.is_enabled()
        check("pageshow.persisted while submitting → Donate re-enabled", dis and en, f"disabled before={dis}, enabled after={en}")
        await page.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: false}))")
        await ctx.close(); await b.close()
    print(f"TOTAL {len(res)} PASS {sum(res)}"); sys.exit(0 if all(res) else 1)
asyncio.run(main())
