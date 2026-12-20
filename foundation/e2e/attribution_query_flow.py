import asyncio, json, re
from urllib.parse import urlencode, urlsplit, parse_qs
from playwright.async_api import async_playwright
CLICK='Iw'+('x'*199)
ID='120255369522820119'
CAMPAIGN='LOCAL Real Name|'+ID
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True)
  ctx=await b.new_context(viewport={'width':1280,'height':1800})
  page=await ctx.new_page(); payloads=[]; errors=[]; blocked=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  async def router(route):
   u=route.request.url
   if not u.startswith('http://localhost:8080'):
    blocked.append(urlsplit(u).hostname); return await route.abort()
   if '/api/create-checkout-session' in u:
    payloads.append(json.loads(route.request.post_data)); return await route.fulfill(json={'url':'http://localhost:8080/__mock_checkout','orderId':'ord_'+'cd'*16})
   if '/api/public/meta-capi' in u: return await route.fulfill(json={'ok':True})
   if '/__mock_checkout' in u: return await route.fulfill(body='<html><h1>Local simulated checkout</h1></html>',content_type='text/html')
   return await route.continue_()
  await ctx.route('**/*',router)
  await page.goto('http://localhost:8080',wait_until='networkidle')
  # Same-origin only; no credentials. Every storage access fails from now on.
  await page.evaluate("""() => { for (const n of ['localStorage','sessionStorage']) Object.defineProperty(window,n,{configurable:true,get(){throw Error('LOCAL storage unavailable')}}); }""")
  query=urlencode({'donate':'1','utm_campaign':CAMPAIGN,'utm_id':ID,'fbclid':CLICK,'extra':'keep'})
  # Drive actual SPA navigation after disabling both storage properties.
  await page.evaluate("""async href => { const r=await import('/src/router.tsx'); const router=r.getRouter(); await router.load(); await router.navigate({href}); }""",'/campaigns/support-melissas-fight-against-cancer?'+query+'#story')
  dlg=page.get_by_role('dialog'); await dlg.wait_for(timeout=15000)
  await page.wait_for_timeout(600)
  q=parse_qs(urlsplit(page.url).query)
  assert 'donate' not in q and q['utm_id']==[ID] and q['fbclid']==[CLICK] and q['extra']==['keep'],q
  assert urlsplit(page.url).fragment=='story'
  at=await page.evaluate("async()=> (await import('/src/lib/attribution.ts')).getAttribution()")
  assert at['utm_campaign']==CAMPAIGN and at['utm_id']==ID and at['fbc'].endswith('.'+CLICK)
  await page.screenshot(path='/tmp/browser/attribution/donate_query.png')
  await page.keyboard.press('Escape')
  # Reload preserved query reconstructs attribution; disable both storages before getAttribution again.
  await page.reload(wait_until='networkidle')
  await page.evaluate("""() => { for (const n of ['localStorage','sessionStorage']) Object.defineProperty(window,n,{configurable:true,get(){throw Error('LOCAL storage unavailable')}}); }""")
  await page.get_by_role('button',name=re.compile(r'^Donate \$')).first.click(); await dlg.wait_for()
  await dlg.get_by_role('button',name=re.compile(r'^\$?100\b')).first.click()
  await dlg.get_by_role('button',name=re.compile(r'^(Donate|Continue)',re.I)).last.click()
  await page.wait_for_url('**/__mock_checkout')
  assert len(payloads)==1 and payloads[0]['amount']==100
  a=payloads[0]['attribution']; assert a['utm_id']==ID and a['utm_campaign']==CAMPAIGN and a['fbc'].endswith('.'+CLICK)
  assert 'email' not in a and 'landing_page' not in a
  await page.screenshot(path='/tmp/browser/attribution/mock_redirect.png')
  assert not errors,errors
  print('PASS: donate-only removed; full query/hash/ID preserved; storage failure + reload; real drawer USD100; one mocked checkout and redirect; no page errors. External requests blocked:',sorted(set(blocked)))
  await b.close()
asyncio.run(main())
