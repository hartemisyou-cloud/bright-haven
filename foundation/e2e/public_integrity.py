import asyncio,json,re,os,base64
from pathlib import Path
from playwright.async_api import async_playwright
BASE='http://localhost:8080'
OUT=Path('/tmp/browser/integrity'); OUT.mkdir(parents=True, exist_ok=True)
ORDER='ord_'+'ab'*16
FBSTUB="""(function(){var q=(window.fbq&&window.fbq.queue)||[];var f=function(){var a=Array.from(arguments);window.__rec&&window.__rec(a)};f.queue=[];f.loaded=true;f.version='2.0';f.push=f;window.fbq=f;window._fbq=f;q.forEach(function(a){f.apply(null,a)});})();"""
# Optional local original-photo fixtures, never fetched by this test.
media=json.loads(Path(os.environ['CAMPAIGN_MEDIA_FIXTURES']).read_text()) if os.environ.get('CAMPAIGN_MEDIA_FIXTURES') else {}
neutral_png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=')
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True)
  ctx=await b.new_context(viewport={'width':1280,'height':1800})
  page=await ctx.new_page(); errors=[]; capi=[]; sessions=[]; pixels=[]; prevented=[]; dead=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  await page.expose_function('__rec', lambda a:pixels.append(a))
  async def route(r):
   u=r.request.url
   if u.startswith(BASE):
    if '/api/public/meta-capi' in u: capi.append(json.loads(r.request.post_data)); return await r.fulfill(json={'ok':True})
    if '/api/public/geo' in u: return await r.fulfill(json={'country':'US','lang':'en'})
    if '/api/public/translate' in u: return await r.fulfill(json={'translations':{}})
    if '/api/create-checkout-session' in u:
     sessions.append(json.loads(r.request.post_data))
     if len(sessions)==1: return await r.fulfill(status=500,json={'error':'Simulated failure'})
     await asyncio.sleep(.3)
     return await r.fulfill(json={'url':BASE+'/__mockstripe','orderId':ORDER})
    if '/api/donation-status' in u: return await r.fulfill(json={'state':'not_confirmed'})
    if '/__mockstripe' in u: return await r.fulfill(body='<title>Simulated checkout</title><h1>Simulated checkout</h1>',content_type='text/html')
    return await r.continue_()
   if 'hopeful-campaigns-hub.lovable.app' in u: dead.append(u)
   if 'connect.facebook.net' in u: return await r.fulfill(body=FBSTUB,content_type='text/javascript')
   # Use original local fixture bytes when supplied, otherwise a neutral test pixel (not a person's photo).
   if '/__l5e/assets-v1/' in u:
    key=u[u.index('/__l5e/assets-v1/'):]
    fixture=media.get(key)
    if fixture: return await r.fulfill(body=Path(fixture['file']).read_bytes(),content_type=fixture['content_type'])
    return await r.fulfill(body=neutral_png,content_type='image/png')
   prevented.append(u.split('/')[2]); return await r.abort()
  await ctx.route('**/*',route)
  await page.goto(BASE+'/',wait_until='networkidle')
  text=await page.locator('body').inner_text()
  assert '$6,684' not in text and '167 donors' not in text and 'closes in 38 days' not in text
  await page.screenshot(path=str(OUT/'home-desktop.png'))
  # Full sitemap coverage, no checkout endpoints are forwarded.
  import xml.etree.ElementTree as ET
  urls=[x.text for x in ET.parse('/dev-server/public/sitemap.xml').getroot().iter() if x.tag.endswith('loc')]
  checked=[]
  for viewport in [{'width':1280,'height':1800}, {'width':390,'height':844}]:
   await page.set_viewport_size(viewport)
   for url in urls:
    path='/'+url.split('/',3)[3] if len(url.split('/',3))==4 else '/'
    await page.goto(BASE+path,wait_until='domcontentloaded'); await page.wait_for_timeout(90)
    body=await page.locator('body').inner_text()
    assert not re.search(r'Every campaign (?:is )?verified|100% donor|100% secure|donor protection guarantee|Most donated|\d[\d,]* donors|\$[\d,]+ raised|\d+% funded',body,re.I),(path,'unsupported facts')
    if path.startswith('/campaigns/'):
     assert await page.locator('img[src*="hopeful-campaigns-hub"]').count()==0,path
     assert await page.locator('meta[property="og:image"][content*="hopeful-campaigns-hub"]').count()==0,path
    checked.append(path)
  assert not errors,errors
  # Unrecoverable cover + gallery placeholder; no dead-host request.
  await page.goto(BASE+'/campaigns/help-louis-get-treatment-and-keep-a-home',wait_until='networkidle')
  assert await page.get_by_role('img',name=re.compile('photo unavailable')).count()>0
  await page.screenshot(path=str(OUT/'missing-desktop.png'))
  await page.set_viewport_size({'width':390,'height':844})
  await page.screenshot(path=str(OUT/'missing-mobile.png'))
  # Recovered cover substituted with image bytes, never changed in project.
  await page.goto(BASE+'/campaigns/support-wyatts-battle-against-terminal-cancer?fbclid=LOCALCLICK&utm_source=fixture&utm_campaign=SIMULATED',wait_until='networkidle')
  img=page.locator('img[src*="assets-v1"]').first
  assert await img.evaluate('(i)=>i.complete && i.naturalWidth>0')
  await page.screenshot(path=str(OUT/'wyatt-mobile.png'))
  await page.set_viewport_size({'width':1280,'height':1800})
  before=len([c for c in capi if c['eventName']=='InitiateCheckout'])
  await page.get_by_role('button',name=re.compile(r'^Donate \$50')).first.click()
  dialog=page.get_by_role('dialog'); await dialog.wait_for()
  assert await dialog.locator('input,textarea').count()==0
  await dialog.get_by_role('button',name='$100',exact=True).click()
  donate=dialog.get_by_role('button',name=re.compile(r'^Donate \$100')).last
  await donate.click(); await page.get_by_text('Simulated failure',exact=True).wait_for()
  assert len([c for c in capi if c['eventName']=='InitiateCheckout'])==before
  await page.screenshot(path=str(OUT/'drawer-error-desktop.png'))
  await donate.dblclick(); await page.wait_for_url('**/__mockstripe')
  assert len(sessions)==2 and all(s['amount']==100 for s in sessions)
  assert all(s['attribution']['utm_source']=='fixture' and s['attribution']['utm_campaign']=='SIMULATED' for s in sessions)
  ic=[c for c in capi if c['eventName']=='InitiateCheckout']; pic=[a for a in pixels if a[0]=='track' and a[1]=='InitiateCheckout']
  assert len(ic)==1 and len(pic)==1
  assert ic[0]['eventId']==pic[0][3]['eventID']=='ic_'+ORDER
  assert ic[0]['customData']['value']==100 and ic[0]['customData']['currency']=='USD'
  assert ic[0]['fbc'].endswith('.LOCALCLICK')
  assert not dead,dead
  assert not errors,errors
  result={'sitemap_pages':len(urls),'page_viewport_checks':len(checked),'page_errors':errors,'checkout_requests_simulated':len(sessions),'initiate_checkout_simulated':len(ic),'known_dead_host_requests':len(dead),'external_requests_sent':0,'external_hosts_blocked':sorted(set(prevented))}
  (OUT/'results.json').write_text(json.dumps(result,indent=2)); print(json.dumps(result))
  await b.close()
asyncio.run(main())
