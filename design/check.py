from playwright.sync_api import sync_playwright
from pathlib import Path
import os
folder=Path(__file__).parent.resolve()
with sync_playwright() as pw:
 exe=Path(os.environ['LOCALAPPDATA'])/'ms-playwright/chromium-1255/chrome-win64/chrome.exe'
 b=pw.chromium.launch(executable_path=str(exe) if exe.exists() else None,args=['--disable-gpu'])
 errors=[]
 for width in [1300,320]:
  p=b.new_page(viewport={'width':width,'height':1010})
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(4000)
  p.goto((folder/'index.html').as_uri())
  for j,pg in enumerate(['home','choose','edit','train','meal']):
   p.locator('#routes button').nth(j).click()
   if width==1300:p.locator('main').screenshot(path=str(folder/'screens'/(pg+'.png')))
   for idx in range(3):
    if width==320:p.locator('#variants button').nth(idx+1).click()
    a=p.locator('.phone').nth(idx)
    print(width,pg,idx,a.locator('.area').evaluate('e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]'))
    assert a.locator('.area').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.reload()
  for idx in range(3):
   if width==320:p.locator('#variants button').nth(idx+1).click()
   a=p.locator('.phone').nth(idx)
   def tap(cmd): a.locator('[data-a="'+cmd+'"]').first.click()
   tap('pick')
   for k in range(4):tap('toggle:'+str(k))
   tap('group:6')
   a.locator('.items .line').first.click()
   tap('edit')
   assert a.locator('.arr').count()==5
   tap('up:4')
   a.locator('input').fill("Chest day")
   tap('save');tap('home');tap('begin')
   tap('more:w');tap('set');tap('set')
   assert a.locator('.set b').all_inner_texts()==['82.5','5','82.5','5']
   tap('home');tap('food');tap('log');tap('work');tap('undo:1')
   assert a.locator('.set b').count()==2
   tap('finish');tap('home');tap('plan');tap('template:0')
   assert a.locator('.arr').count()==5
  p.close()
 b.close()
 assert not errors,errors
 print('passed')
