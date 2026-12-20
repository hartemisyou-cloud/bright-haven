import asyncio,json,re,base64
from pathlib import Path
from playwright.async_api import async_playwright
BASE='http://localhost:8080'; OUT=Path('/tmp/browser/visual-restoration');OUT.mkdir(parents=True,exist_ok=True)
fixtures=json.loads((OUT/'fixtures.json').read_text())
ORDER='ord_'+'ab'*16
FBSTUB="""(function(){var q=(window.fbq&&window.fbq.queue)||[];var f=function(){var a=Array.from(arguments);window.__rec&&window.__rec(a)};f.queue=[];f.loaded=true;f.version='2.0';f.push=f;window.fbq=f;window._fbq=f;q.forEach(function(a){f.apply(null,a)});})();"""
WYATT='support-wyatts-battle-against-terminal-cancer';GIRLS='get-necessities-for-less-privileged-girls';UNKNOWN='david-mobility'
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True);ctx=await b.new_context(viewport={'width':1440,'height':1800});page=await ctx.new_page()
  errors=[];sessions=[];capi=[];pixels=[];blocked=[];dead=[];checks=0
  page.on('pageerror',lambda e:errors.append(str(e)));await page.expose_function('__rec',lambda a:pixels.append(a))
  async def route(r):
   u=r.request.url
   if u.startswith(BASE):
    if '/api/' in u:
     if '/meta-capi' in u:capi.append(json.loads(r.request.post_data));return await r.fulfill(json={'ok':True})
     if '/geo' in u:return await r.fulfill(json={'country':'US','language':'en','lang':'en'})
     if '/translate' in u:
      d=json.loads(r.request.post_data or '{}');return await r.fulfill(json={'translations':d.get('texts',[])})
     if '/create-checkout-session' in u:
      sessions.append(json.loads(r.request.post_data));
      if len(sessions)==1:return await r.fulfill(status=500,json={'error':'Simulated failure'})
      await asyncio.sleep(.3);return await r.fulfill(json={'url':BASE+'/__mockstripe','orderId':ORDER})
     return await r.fulfill(json={'ok':True,'state':'not_confirmed'})
    if '/__mockstripe' in u:return await r.fulfill(body='<h1>Simulated checkout</h1>',content_type='text/html')
    return await r.continue_()
   if 'hopeful-campaigns-hub' in u:dead.append(u)
   if 'connect.facebook.net' in u:return await r.fulfill(body=FBSTUB,content_type='text/javascript')
   if u in fixtures:
    f=fixtures[u];return await r.fulfill(body=Path(f['file']).read_bytes(),content_type=f['type'])
   blocked.append(u);return await r.abort()
  await ctx.route('**/*',route)
  for width in [1440,390]:
   await page.set_viewport_size({'width':width,'height':1800 if width==1440 else 844})
   for id in [WYATT,GIRLS,UNKNOWN]:
    await page.goto(BASE+'/campaigns/'+id,wait_until='networkidle');await page.wait_for_timeout(200)
    history=page.locator('[data-campaign-history]').filter(visible=True)
    if id==WYATT:
     text=await history.first.inner_text()
     for value in ['$61,312','$100,000','61%','2,278','GoFundMe history','Nov 9, 2026']:assert value in text,(width,value,text)
     assert 'Jan 22, 2025' in await page.locator('body').inner_text()
     donors=page.locator('[data-historical-donations]');assert await donors.locator('li').count()==6
     assert await donors.locator('time[datetime="2026-11-08T20:06:24.000-06:00"]').first.inner_text()=="Nov 8, 2026"
     assert 'Jodi Timmons' in await donors.inner_text() and 'largest in this list' in (await donors.inner_text()).lower()
     await donors.get_by_role('button').click();assert await donors.locator('li').count()==7
     assert 'Jacob Jewett' in await donors.inner_text()
     assert await page.locator('a[href="https://www.gofundme.com/f/'+WYATT+'"]').count()>0
     await donors.screenshot(path=str(OUT/('wyatt-donations-'+str(width)+'.png')))
    elif id==GIRLS:
     text=await history.first.inner_text();assert '€9,733' in text and '€10,000' in text and '591' in text
     assert '€89' in await page.locator('[data-historical-donations]').inner_text()
     assert '$4,350' not in await page.locator('body').inner_text()
    else:
     assert await page.locator('aside [data-campaign-history], [data-historical-donations]').count()==0
     assert 'David needs adapted equipment' in await page.locator('body').inner_text()
    await page.evaluate('scrollTo(0,0)');await page.screenshot(path=str(OUT/(id+'-'+str(width)+'.png')))
    if id!=UNKNOWN:
     img=page.locator('img[src*="assets-v1"]').first;assert await img.evaluate('(i)=>i.complete&&i.naturalWidth>1')
    assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(id,width)
    checks+=1
   for path in ['/','/about','/most-loved']:
    await page.goto(BASE+path,wait_until='networkidle');assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(path,width)
    if path=='/':
     assert await page.locator('a[href="/campaigns/david-mobility"]').count()>=2
     assert await page.locator('a[href="/help-center"]').count()>0
     assert await page.locator('a[href="/refund-policy"]').count()>0
     assert '$6,684' not in await page.locator('body').inner_text()
    await page.screenshot(path=str(OUT/((path.replace('/','') or 'home')+'-'+str(width)+'.png')));checks+=1
  await page.set_viewport_size({'width':1440,'height':1800})
  await page.goto(BASE+'/campaigns/'+WYATT+'?fbclid=LOCALCLICK&utm_source=fixture&utm_campaign=SIMULATED',wait_until='networkidle')
  await page.get_by_role('button',name=re.compile(r'^Donate \$50')).first.click();dialog=page.get_by_role('dialog');await dialog.wait_for()
  assert await dialog.locator('input,textarea').count()==0
  assert 'your contribution' in (await dialog.inner_text()).lower()
  assert '$61,312' not in await dialog.inner_text()
  await dialog.get_by_role('button',name='$100',exact=True).click();await dialog.screenshot(path=str(OUT/'drawer-1440.png'))
  donate=dialog.get_by_role('button',name=re.compile(r'^Donate \$100')).last
  await donate.click();await page.get_by_text('Simulated failure',exact=True).wait_for();assert not [c for c in capi if c['eventName']=='InitiateCheckout']
  await donate.dblclick();await page.wait_for_url('**/__mockstripe')
  assert len(sessions)==2 and all(s['amount']==100 for s in sessions)
  assert all(s['attribution']['utm_source']=='fixture' and s['attribution']['utm_campaign']=='SIMULATED' for s in sessions)
  ic=[c for c in capi if c['eventName']=='InitiateCheckout'];pic=[a for a in pixels if a[0]=='track' and a[1]=='InitiateCheckout']
  assert len(ic)==1 and len(pic)==1 and ic[0]['eventId']==pic[0][3]['eventID']=='ic_'+ORDER
  assert ic[0]['customData']['currency']=='USD' and ic[0]['customData']['value']==100 and ic[0]['fbc'].endswith('.LOCALCLICK')
  # Same separate USD flow for EUR source history, intercepted before any external payment.
  await page.set_viewport_size({'width':390,'height':844});await page.goto(BASE+'/campaigns/'+GIRLS,wait_until='networkidle')
  await page.get_by_role('button',name=re.compile(r'^Donate to Support')).first.click();dialog=page.get_by_role('dialog');await dialog.wait_for()
  await dialog.get_by_role('button',name='$100',exact=True).click();await dialog.screenshot(path=str(OUT/'drawer-390.png'))
  await dialog.get_by_role('button',name=re.compile(r'^Donate \$100')).last.click();await page.wait_for_url('**/__mockstripe')
  assert sessions[-1]['amount']==100 and sessions[-1]['campaignId']==GIRLS
  assert not errors,errors;assert not dead,dead
  result={'branch':'restaurar-visual-apoio','page_viewport_checks':checks,'page_errors':errors,'checkout_attempts_simulated':len(sessions),'external_events_sent':0,'external_payments_sent':0,'dead_host_requests':len(dead),'external_hosts_blocked':sorted(set(u.split('/')[2] for u in blocked))}
  (OUT/'results.json').write_text(json.dumps(result,indent=2));print(json.dumps(result));await b.close()
asyncio.run(main())
