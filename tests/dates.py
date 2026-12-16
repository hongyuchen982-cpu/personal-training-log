"""Regression checks for per-day state, athlete evidence, and catalog migration."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
screens=root/'release'/'0.10'
screens.mkdir(exist_ok=True)
def run(page,width):
    page.set_default_timeout(3900)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.goto((root/'web/index.html').as_uri())
    read=page.evaluate
    def click(a):
        page.locator('[data-a="'+a+'"]').first.click()
        assert not errors,errors
    def show(name):
        assert read('$(".area").scrollWidth<=$(".area").clientWidth+1'),name
        if width==390:
            read('document.getElementById("toast").hidden=true')
            page.screenshot(path=str(screens/(name+'.png')))
    def day(d):
        read('d=>dispatch("day",d)',d)
    def field(n):return page.locator('[name="'+n+'"]')
    today,d1,d2,d3=read('[0,1,2,3].map(i=>offset(date(),i))')
    click('build');click('toggle:0');click('direct');field('w').fill('60');click('set');click('home')
    day(d1);assert read('!runHere() && nextPlan()===null')
    click('restDay');show('rest')
    day(d2);click('athletes');click('athlete:1');show('ronnie')
    click('session:ronA');show('source');click('placeSource:ronA');show('scheduled')
    assert read('viewDay===offset(date(),2) && db.run.sets[0].w===60 && db.scheduled.length===1')
    assert read('totals(currentDayPlan())')=='4 个动作 · 14 组'
    assert page.locator('.rx').count()==4
    click('plan');show('plan')
    sid=read('db.scheduled[0].id')
    click('dayMove:'+sid+'_0');show('weight');field('dayCount').fill('4');field('dayReps').fill('9');field('dayWeight').fill('62.5');click('saveMove')
    assert read('db.scheduled[0].blocks[0][0].w===62.5 && db.run.sets[0].w===60')
    assert read('totals(db.scheduled[0])')=='4 个动作 · 13 组'
    click('editScheduled:'+sid);click('unpick:3');click('saveScheduled')
    assert read('currentDayPlan().ids.length===3&&sourcePlan(sourceFor("ronA")).ids.length===4')
    click('restDay');click('yes');assert read('resting()&&nextPlan()===null')
    click('unrest');assert read('currentDayPlan().ids.length===3')
    day(d3);click('build');click('toggle:1');click('home')
    day(d2);assert read('!db.draft')
    day(d3);assert read('db.draft.ids[0]===1')
    click('mealNew');click('emptyMeal');field('mealName').fill('tomorrow');click('home')
    day(d2);assert read('!db.mealDraft');day(d3);assert read('db.mealDraft.name==="tomorrow"')
    day(d1);assert read('resting() && !runHere() && onDay(viewDay).length===0')
    click('work');assert read('viewDay===date()&&db.run.sets.length===1')
    click('stop');click('finish');click('home')
    day(d3);click('athletes');click('athlete:2');click('series');show('series')
    click('confirmSeries');assert read('db.scheduled.length===7 && resting(offset(date(),9))')
    assert read('waiting(viewDay)[0].origin==="arn0"')
    click('plan');click('undoSeries');click('yes')
    assert read('db.scheduled.length===1 && db.rests.length===1')
    day(today);click('athletes');click('athlete:0');click('session:cb24')
    assert '未披露' in page.locator('.area').inner_text()
    click('back');click('series');click('confirmSeries')
    assert read('db.scheduled.length===4 && resting(offset(date(),7)) && resting(offset(date(),3))')
    day(read('offset(date(),4)'));click('editScheduled:'+read('currentDayPlan().id'));click('toggle:11');click('arrange');click('saveScheduled')
    assert read('currentDayPlan().ids[0]===11')
    day(today);click('athletes');click('athlete:1');click('session:ronA');click('placeSource:ronA')
    click('dayMove:'+read('currentDayPlan().id')+'_0');click('launchMove');show('execute')
    assert field('reps').input_value()=='8' and field('w').input_value()=='60'
    read('checkBackup(JSON.parse(JSON.stringify(db)))');page.reload()
    assert read('db.run.origin==="ronA" && db.run.targets[0].sets===5')
    click('home');click('lib');click('catalog')
    for s in ['史密斯','倒蹬','哈克','蝴蝶机','爬楼','绳索','龙门架','划船机','保加利亚','犀牛蹲','插片','髋外展','反向飞鸟']:
        field('search').fill(s)
        assert page.locator('.items button').count()>0,s
    field('search').fill('');click('gear');show('gear');click('useGear:史密斯机');show('equipment')
    assert page.locator('.items button').count()>=10
    page.locator('.items button').first.click();show('exercise')
    assert read('moves.length')==260
    assert read('sourceSessions.length===16 && sourceSessions.every(s=>sourcePlan(s).ids.every(i=>moves[i]))')
    assert read('totals(sourcePlan(sourceFor("cb19")))')=='5 个动作 · 17 组'
    assert read('sourcePlan(sourceFor("cb19")).targets[0].sets===4')
    assert read('sourcePlan(sourceFor("ronLeg")).ids.some(i=>weightUnit(i)==="英尺")')
    read('tab("lib")');click('athletes');click('athlete:0');click('session:cb19');show('cb')
    click('back');click('session:cb25');show('arms')
    read('tab("home")');click('nextWeek');assert read('viewDay===offset(date(),7)');click('prevWeek');assert read('viewDay===date()')
    assert read('new Set(moves.map(m=>m.n)).size')==260
    assert read('moves.every((_,i)=>device(i)&&typeof teaching(i)==="string")')
    if width==390:
        assert read('''async()=>{let images=moves.flatMap((m,i)=>[0,1].map(j=>photoPath(i,j))).filter(Boolean);for(let n=0;n<images.length;n+=12)await Promise.all(images.slice(n,n+12).map(src=>{let im=new Image();im.src=src;return im.decode()}));return images.length}''')==424
    read('''()=>{let x=blank();x.custom.push({n:"旧动作",unit:"档位",g:1});x.templates.push(entry("旧模板",[38]));x.favorites=[38];checkBackup(x);setDB(x);persist()}''')
    page.reload()
    assert read('moves[38].n==="旧动作"&&db.templates[0].ids[0]===38&&fav(38)&&moves.length===261')
    assert read('sourcePlan(sourceFor("ronA")).ids.map(i=>moves[i].n)[1]==="上斜杠铃卧推"')
    assert not errors,errors
    print('calendar, migration, catalog passed',width,flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True)
    for width in [390,320]:
        page=browser.new_page(viewport={'width':width,'height':844})
        try:run(page,width)
        except Exception:
            print(page.locator('body').inner_text()[:460])
            raise
        page.close()
    browser.close()
