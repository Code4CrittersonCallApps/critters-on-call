
import sys,asyncio
from playwright.async_api import async_playwright
base=sys.argv[1]; out=sys.argv[2]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    errs=[]
    for name,vp,mobile in [('desktop',{'width':1400,'height':1000},False),('phone',{'width':390,'height':844},True)]:
      pg=await b.new_page(viewport=vp,is_mobile=mobile,device_scale_factor=2 if mobile else 1)
      pg.on('pageerror',lambda e: errs.append(str(e)))
      await pg.goto(base,wait_until='networkidle')
      await pg.wait_for_selector('.card')
      await pg.screenshot(path=f'{out}/wiifm-{name}-top.png')
      await pg.evaluate("document.getElementById('map').scrollIntoView({behavior:'instant'})")
      await pg.wait_for_timeout(1500)
      await pg.screenshot(path=f'{out}/wiifm-{name}-map.png')
      n=await pg.eval_on_selector_all('.card','e=>e.length')
      await pg.select_option('#fIcp','Business owners'); n2=await pg.eval_on_selector_all('.card','e=>e.length')
      await pg.select_option('#fIcp',''); await pg.select_option('#fProb','p5'); n3=await pg.eval_on_selector_all('.card','e=>e.length')
      await pg.select_option('#fProb',''); await pg.select_option('#fRev','2'); n4=await pg.eval_on_selector_all('.card','e=>e.length')
      await pg.select_option('#fRev',''); await pg.select_option('#fSeg','CDD / HOA'); n5=await pg.eval_on_selector_all('.card','e=>e.length')
      await pg.evaluate("document.getElementById('map').scrollIntoView({behavior:'instant'})"); await pg.wait_for_timeout(1500)
      await pg.screenshot(path=f'{out}/wiifm-{name}-filtered-cdd.png')
      print(name,'all',n,'owners',n2,'p5',n3,'rev2',n4,'cdd',n5)
    print('errors',errs)
    await b.close()
asyncio.run(main())
