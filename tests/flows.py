from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
root=Path(__file__).resolve().parents[1]
def run(p):
 p.set_default_timeout(4000)
 errors=[]
 p.on('pageerror', lambda e: errors.append(str(e)))
 p.on('console', lambda m: print(m.text) if m.type=='error' else None)
 p.on('dialog',lambda d:d.accept())
 p.goto((root/'web/index.html').as_uri())
 def tap(id):
  p.locator('[data-a="'+id+'"]').first.click()
 def field(name):return p.locator('[name="'+name+'"]')
 def fill(name,s):field(name).fill(str(s))
 def read(q):return p.evaluate(q)
 def db():return read("JSON.parse(localStorage.getItem('daybook1'))")
 def page(v):assert read('p')==v, (read('p'),v)
 def go(k):p.evaluate('k=>tab(k)',k)
 def act(k):p.evaluate('x=>dispatch(...x.split(":"))',k)
 page('home')
 tap('build')
 for i in [0,1,2,3]:tap('toggle:'+str(i))
 tap('group:6');tap('toggle:27');tap('arrange');tap('rise:4');fill('planName','Chest & core');tap('saveTemplate')
 assert db()['templates'][0]['ids']==[0,1,2,27,3]
 tap('home');tap('begin');page('work')
 tap('batch');fill('count',5);fill('bw',50);fill('br',5);tap('batchSave')
 for w,r,k in [(20,8,'热身'),(40,5,'热身'),(65,2,'顶组'),(50,6,'回退'),(50,6,'回退'),(50,6,'回退')]:
  if len(db()['run']['sets'])<4:
   fill('w',w);fill('reps',r);field('kind').select_option(k)
  p.wait_for_timeout(450);tap('set')
 tap('move:1');fill('w',24);tap('move:0');assert field('w').input_value()=='50'
 p.reload();page('work');assert len(db()['run']['sets'])==6
 tap('home');tap('mealNew');tap('emptyMeal');tap('addFood');tap('freshItem')
 fill('foodName','test');fill('quantity',2);field('portion').select_option('片');field('basis').select_option('100g')
 for j,n in enumerate([200,10,22,8]):fill('m'+str(j),n)
 fill('pack',300);fill('count',6);tap('addItem');fill('mealName','lunch');tap('mealTemplate');tap('recordMeal')
 page('meals');tap('mealNew');tap('quickMeal:'+db()['mealTemplates'][0]['id']);tap('item:0');fill('quantity',1);tap('addItem');tap('recordMeal')
 assert read('aggregate(db.meals).values')==[300,15,33,12]
 tap('work');tap('stop');tap('finish');page('report');assert len(db()['logs'][0]['sets'])==6
 tap('home');tap('lib');tap('athletes');tap('athlete:0');tap('copyCycle');tap('activate')
 assert len(db()['cycles'][0]['days'])==8
 tap('begin');tap('toggle:19');tap('direct');tap('set');tap('stop');tap('finish');assert db()['cycles'][0]['pos']==1
 tap('home');tap('calendar');tap('restDay');tap('yes');assert db()['cycles'][0]['pos']==1
 tap('unrest');tap('lib');tap('athletes');tap('athlete:0');tap('athMeal')
 assert len(db()['mealTemplates'])==2
 tap('home');tap('body');tap('weight');fill('kg','78.5');tap('weigh')
 assert db()['weights'][0]['kg']==78.5
 read('checkBackup(JSON.parse(JSON.stringify(db)))')
 assert read('guides.length===38 && moves.length===260')
 assert read('sourceSessions.every(s=>sourcePlan(s).ids.length===s.rows.length)')
 assert read('guides.every((g,i)=>moves[g[3]] && teaching(i).includes("motion"+i+"-1.jpg"))')
 go('catalog');tap('group:0');tap('detail:0')
 assert p.locator('.motion img').evaluate_all("async els=>{await Promise.all(els.map(x=>x.decode()));return els.length===2 && els.every(x=>x.naturalWidth>0)}")
 go('plan');tap('build');tap('toggle:0');tap('arrange');tap('block:0')
 for w,n,r,k in [(40,1,6,'热身'),(80,1,3,'顶组'),(60,4,5,'回退')]:
  fill('blockW',w);fill('blockN',n);fill('blockR',r);field('blockKind').select_option(k);tap('appendBlock')
 tap('back');tap('saveTemplate')
 tid=db()['templates'][0]['id'];tap('template:'+tid);tap('startTemplate')
 for w,k in [(40,'热身'),(80,'顶组'),(60,'回退')]:
  assert field('w').input_value()==str(w)
  assert field('kind').input_value()==k
  p.wait_for_timeout(470);tap('set')
 tap('stop');field('ended').select_option('中断');fill('reason','Interrupted');tap('finish')
 assert db()['logs'][-1]['status']=='中断' and len(db()['logs'][-1]['sets'])==3
 assert db()['cycles'][0]['pos']==1
 read('checkBackup(JSON.parse(JSON.stringify(db)))')
 assert read('srFoods.length')==21
 assert read('nutrition(referenceFood(3))[0]')==234
 assert read('nutrition(referenceFood(1))[0]')==155
 assert read('nutrition({...referenceFood(3),unit:"mL"})[0]') is None
 assert read('nutrition({...referenceFood(3),unit:"两",amount:2})[0]')==130
 assert read('nutrition({...referenceFood(3),unit:"斤",amount:1})[0]')==650
 go('home');tap('mealNew');tap('emptyMeal');tap('addFood');tap('refFood:3');tap('addItem');tap('asMenu')
 assert read('aggregate(db.meals).values')==[300,15,33,12]
 tap('menuOpen:'+db()['menu'][0]['id']);tap('item:0');fill('quantity',90);tap('addItem');tap('recordMeal')
 assert read('aggregate(db.meals).values[0]')==417
 assert db()['menu'][0]['items'][0]['amount']==180
 go('plan');tap('newCycle');field('cycleMode').select_option('week')
 for j in range(7):tap('pushDay:'+('rest' if j==6 else tid))
 tap('saveCycle');tap('activate')
 assert read("current().pos===(new Date().getDay()+6)%7")
 go('plan');tap('cycle:'+db()['cycles'][0]['id']);tap('pause')
 assert db()['cycles'][0]['paused']
 tap('cycleDay:4');tap('changeDay');fill('planName','Thursday alternative');tap('overwriteDay')
 week=db()['cycles'][0]['days']
 assert len({d['id'] for d in week})==7 and week[4]['name']=='Thursday alternative' and week[0]['name']!='Thursday alternative'
 go('lib');tap('catalog');tap('detail:2');tap('favorite:2');tap('back')
 field('equipment').select_option('收藏')
 assert p.locator('.items button').count()==1
 field('equipment').select_option('常练')
 assert p.locator('.items button').first.get_attribute('data-a')=='detail:0'
 p.reload();assert db()['favorites']==[2]
 for athlete in range(5):
  i=str(athlete)
  go('lib');tap('athletes');tap('athlete:'+i);tap('copyCycle')
  assert read('db.cycles[0].days.length===athletes['+i+'].days.length')
  go('lib');tap('athletes');tap('athlete:'+i);tap('session:'+read('sourceSessions.find(s=>s.a==='+i+').key'));tap('keepSource:'+read('sourceSessions.find(s=>s.a==='+i+').key'))
  assert read('db.templates[0].ids.length>0')
  go('lib');tap('athletes');tap('athlete:'+i);tap('athMeal')
  assert read('db.mealTemplates[0].items.length===athletes['+i+'].meal.length')
  read('checkBackup(JSON.parse(JSON.stringify(db)))')
 go('home');tap('build');tap('toggle:0');tap('direct')
 tap('batch');fill('count',5);fill('bw',50);fill('br',5);tap('batchSave')
 read('dispatch("set");dispatch("set")')
 assert len(db()['run']['sets'])==1
 p.wait_for_timeout(450);tap('more:w');tap('set')
 assert db()['run']['sets'][-1]['w']==52.5
 tap('undo');tap('less:w');p.wait_for_timeout(460);tap('set')
 fill('reps',3);p.wait_for_timeout(460);tap('set')
 tap('stop');field('ended').select_option('中断');tap('finish')
 assert read('sessionStats(db.logs.at(-1))')=='3 组 · 13 次'
 p.reload();assert db()['logs'][-1]['planned']['0']['count']==5
 go('home');tap('body');tap('weight');fill('kg','82');field('condition').select_option('餐后');tap('weigh')
 assert read('mean(0)')=='78.5 kg · 1 天'
 assert read('historyFor(0,"每手 kg")===null')
 assert read('historyFor(0,"总重 kg").sets.length===3')
 go('home');tap('mealNew');tap('quickMeal:'+db()['mealTemplates'][-1]['id']);fill('mealDate',read('offset(date(),-1)'));tap('recordMeal')
 assert read('here(db.meals).length===1 && here(db.meals,date()).length===3')
 assert read('aggregate(here(db.meals,date())).values[0]===417')
 go('home');tap('today')
 go('lib');tap('catalog');tap('custom');fill('n','自定义划船');field('unit').select_option('档位');tap('newMove')
 assert read('moves.length')==261
 read('checkBackup(JSON.parse(JSON.stringify(db)))')
 for j in range(38):
  p.evaluate("i=>go('detail',String(i),false)",j)
  assert p.locator('.motion img').evaluate_all("async els=>{await Promise.all(els.map(x=>x.decode()));return els.length===2 && els.every(x=>x.naturalWidth>0)}")
 go('home')
 for c in 'ABC':
  p.evaluate("c=>{db.theme=c;render()}",c)
  for route in ['home','plan','stats','lib','meals','catalog','calendar','settings']:
   go(route)
   assert read("document.querySelector('.area').scrollWidth<=document.querySelector('.area').clientWidth+1"),(route,c)
 assert not errors,errors
 print('passed',p.viewport_size)
with sync_playwright() as pw:
 exe=Path(os.environ['LOCALAPPDATA'])/'ms-playwright/chromium-1255/chrome-win64/chrome.exe'
 b=pw.chromium.launch(executable_path=str(exe) if exe.exists() else None,args=['--disable-gpu'])
 for w in [390,320]:
  p=b.new_page(viewport={'width':w,'height':800})
  try:run(p)
  except Exception:
   print(p.locator('body').inner_text()[:420])
   raise
  p.close()
 b.close()
