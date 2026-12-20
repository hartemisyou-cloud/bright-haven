import asyncio, json, re
from playwright.async_api import async_playwright
ORDER="ord_"+"ab"*16
FBSTUB="""(function(){var q=(window.fbq&&window.fbq.queue)||[];window.__fb=[];
var f=function(){var a=JSON.parse(JSON.stringify(Array.prototype.slice.call(arguments)));window.__fb.push(a);window.__rec&&window.__rec(a)};
f.queue=[];f.loaded=true;f.version='2.0';f.push=f;window.fbq=f;window._fbq=f;q.forEach(function(a){f.apply(null,a)});})();"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(headless=True); ctx=await b.new_context(viewport={"width":1280,"height":1800}); pg=await ctx.new_page()
    capi=[]; sess=[]; external=[]; px=[]
    await pg.expose_function('__rec', lambda a: px.append(a))
    async def router(route):
      u=route.request.url
      if u.startswith("http://localhost:8080"):
        if "/api/public/meta-capi" in u: capi.append(json.loads(route.request.post_data)); return await route.fulfill(json={"ok":True})
        if "/api/create-checkout-session" in u:
          sess.append(json.loads(route.request.post_data))
          if len(sess)==1: return await route.fulfill(status=500,json={"error":"mock failure"})
          await asyncio.sleep(0.4)
          return await route.fulfill(json={"url":"http://localhost:8080/__mockstripe","orderId":ORDER})
        if "/__mockstripe" in u: return await route.fulfill(body="<html><title>MOCK STRIPE</title></html>",content_type="text/html")
        return await route.continue_()
      if "connect.facebook.net" in u: external.append("fbevents(stubbed)"); return await route.fulfill(body=FBSTUB,content_type="text/javascript")
      external.append(u[:80]); return await route.abort()
    await ctx.route("**/*",router)
    await pg.goto("http://localhost:8080/campaigns/support-melissas-fight-against-cancer?fbclid=LOCALCLICK",wait_until="networkidle"); await pg.wait_for_timeout(3000)
    names=lambda: [c["eventName"] for c in capi]
    print("after load:",names())
    assert names()==["PageView","ViewContent"], names()
    btn=pg.get_by_role("button",name=re.compile(r"^Donate \$")).first
    await btn.click(); dlg=pg.get_by_role("dialog"); await dlg.wait_for(); await pg.wait_for_timeout(800)
    await pg.screenshot(path="/tmp/browser/meta/1_open.png")
    await pg.keyboard.press("Escape"); await pg.wait_for_timeout(800)
    print("after open+close:",names(), "dialog visible:", await dlg.count())
    assert names()==["PageView","ViewContent"] and not any(a[1]=="InitiateCheckout" for a in px), "IC on open/close"
    await btn.click(); await dlg.wait_for()
    await dlg.get_by_role("button",name=re.compile(r"^\$?100\b")).first.click()
    cont=dlg.get_by_role("button",name=re.compile(r"^(Donate|Continue)",re.I)).last
    print("continue label:", await cont.inner_text())
    await cont.click(); await pg.wait_for_timeout(1200)
    print("after mock error:",names(),"sessions:",len(sess))
    assert len(sess)==1 and "InitiateCheckout" not in names() and not any(a[1]=="InitiateCheckout" for a in px), "IC after error"
    await pg.screenshot(path="/tmp/browser/meta/2_error.png")
    await cont.dblclick(); await pg.wait_for_url("**/__mockstripe",timeout=15000); await pg.wait_for_timeout(500)
    print("final url:",pg.url,"sessions:",len(sess),"amounts:",[s.get("amount") for s in sess])
    print("CAPI:",names())
    print("PIXEL:",json.dumps([a for a in px if a[0] in ("track","trackCustom")]))
    ic=[c for c in capi if c["eventName"]=="InitiateCheckout"]
    print("IC capi:",json.dumps(ic))
    assert len(sess)==2 and all(s.get("amount")==100 for s in sess), sess
    assert len(ic)==1, ic
    pic=[a for a in px if a[0]=="track" and a[1]=="InitiateCheckout"]
    assert len(pic)==1, pic
    cd=ic[0]["customData"]
    assert ic[0]["eventId"]==pic[0][3]["eventID"]=="ic_"+ORDER
    assert cd["value"]==100 and isinstance(cd["value"],(int,float)) and cd["currency"]=="USD"
    assert re.fullmatch(r"cmp_[0-9a-f]{32}",cd["content_ids"][0]) and pic[0][2]==cd
    assert not re.search(r"cancer|melissa|content_name|content_category",json.dumps(cd),re.I)
    assert ic[0]["fbc"].endswith(".LOCALCLICK")
    for c in capi:
      m=[a for a in px if a[0]=="track" and a[1]==c["eventName"]]
      assert any(a[3]["eventID"]==c["eventId"] for a in m), ("dedup",c["eventName"])
    print("ALL ASSERTIONS PASSED")
    # pixel calls were recorded on the previous page; re-run stub capture via console: read before nav not possible -> recorded in sessionStorage? print what we have
    await b.close()
    print("external (all stubbed/aborted):",sorted(set(external)))
    assert all(e=="fbevents(stubbed)" or "facebook" not in e for e in external)
asyncio.run(main())
