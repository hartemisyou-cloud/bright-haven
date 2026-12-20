import asyncio,json,re,os
from pathlib import Path
from playwright.async_api import async_playwright
BASE='http://localhost:8080'; OUT=Path('/tmp/browser/media-followup')
manifest=json.loads(Path('/dev-server/docs/remaining-media-recovery.json').read_text())
fixtures=json.loads(Path(os.environ['CAMPAIGN_MEDIA_FIXTURES']).read_text())
langs=['en','es','pt','fr','de','it','nl','pl','tr','ar','hi','id','ja','ko','zh','ru','uk','sv']
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True); ctx=await b.new_context(viewport={'width':1280,'height':1800}); page=await ctx.new_page()
  errors=[];dead=[];api=[];external=[];loaded=set()
  page.on('pageerror',lambda e:errors.append(str(e)))
  async def route(r):
   u=r.request.url
   if u.startswith(BASE):
    if '/api/' in u:
     api.append(u)
     if '/geo' in u:return await r.fulfill(json={'language':'en'})
     if '/translate' in u:
      data=json.loads(r.request.post_data or '{}');return await r.fulfill(json={'translations':data.get('texts',[])})
     return await r.fulfill(json={'ok':True,'state':'not_confirmed'})
    return await r.continue_()
   if 'hopeful-campaigns-hub' in u:dead.append(u)
   key=u[u.index('/__l5e/'): ] if '/__l5e/' in u else ''
   if key in fixtures:
    loaded.add(key); f=fixtures[key];return await r.fulfill(body=Path(f['file']).read_bytes(),content_type=f['content_type'])
   external.append(u);return await r.abort()
  await ctx.route('**/*',route)
  await page.goto(BASE,wait_until='networkidle')
  # Snapshot stale cache state only on this project's origin.
  await page.evaluate('''() => {localStorage.setItem('hu-lang','pt');localStorage.setItem('hu-build-id','2026-11-12-public-integrity');for(const v of ['hu-i18n4','hu-i18n5','hu-i18n6'])localStorage.setItem(v+'-pt',JSON.stringify({'We refuse to let families face the impossible alone. Every campaign here is a real emergency — and every dollar you give lands where it is needed most.':'cada dólar doado vai direto para onde é mais necessário'}))}''')
  await page.reload(wait_until='networkidle')
  assert 'pagamentos são processados pelo Stripe' in await page.locator('footer').inner_text()
  assert 'vai direto' not in await page.locator('footer').inner_text()
  await page.locator('footer').screenshot(path=str(OUT/'footer-pt.png'))
  for lang in langs:
   await page.evaluate('(lang)=>localStorage.setItem("hu-lang",lang)',lang)
   await page.reload(wait_until='networkidle')
   disclosure=page.locator('footer p[data-no-translate]').first
   assert 'Stripe' in await disclosure.inner_text(),lang
   assert await page.locator('html').get_attribute('lang')==lang
  await page.evaluate('()=>localStorage.setItem("hu-lang","en")')
  ids=['support-venus-battle-with-leukemia','8p3y5q-help-mohammed-and-his-family','help-me-walk-again-urgent-spinal-cord-foot-surgery-fund','help-replace-my-prosthetic-leg-before-more-complications','support-talias-healing-journey-after-the-accident','help-louis-get-treatment-and-keep-a-home','help-me-recover-from-tragedy-and-rebuild-my-life','save-life-6kvgb','support-wyatts-battle-against-terminal-cancer']
  # All campaigns holding newly recovered pointers, plus remaining fallbacks.
  data=json.loads(Path(os.environ['CAMPAIGN_DATA_FIXTURES']).read_text())
  newpaths={x['new_pointer']['url'] for x in manifest}
  ids=list(dict.fromkeys(ids+[c['id'] for c in data if any(any(path in u for path in newpaths) for u in c['images'] if u)]))
  checks=0
  for vp in [{'width':1280,'height':1800},{'width':390,'height':844}]:
   await page.set_viewport_size(vp)
   for path in ['/','/campaigns']+['/campaigns/'+id for id in ids]:
    await page.goto(BASE+path,wait_until='networkidle');await page.wait_for_timeout(160)
    assert await page.locator('img[src*="hopeful-campaigns-hub"]').count()==0
    assert await page.locator('meta[content*="hopeful-campaigns-hub"]').count()==0
    if path.endswith('get-treatment-and-keep-a-home'):assert await page.get_by_role('img',name=re.compile('photo unavailable')).count()>0
    # Load lazy story/organizer images as well as galleries.
    await page.evaluate('''async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,30))}}''')
    await page.wait_for_timeout(250)
    imgs=await page.locator('img[src*="assets-v1"]').evaluate_all('(xs)=>xs.map(i=>({src:i.src,ok:i.complete&&i.naturalWidth>0}))')
    assert all(i['ok'] for i in imgs),(path,imgs)
    assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth'),path
    await page.evaluate('scrollTo(0,0)')
    if path in ['/','/campaigns/support-talias-healing-journey-after-the-accident','/campaigns/help-louis-get-treatment-and-keep-a-home']:
     await page.screenshot(path=str(OUT/((path.split('/')[-1] or 'home')+'-'+str(vp['width'])+'.png')))
    checks+=1
  assert not dead,dead
  assert not errors,errors
  assert newpaths<=loaded,sorted(newpaths-loaded)
  result={'desktop_mobile_checks':checks,'languages_checked':len(langs),'new_images_rendered':len(newpaths),'dead_host_requests':len(dead),'page_errors':errors,'external_requests_sent':0,'payment_calls':len([u for u in api if 'checkout' in u]),'external_hosts_blocked':sorted({u.split('/')[2] for u in external})}
  (OUT/'results.json').write_text(json.dumps(result,indent=2));print(json.dumps(result));await b.close()
asyncio.run(main())
