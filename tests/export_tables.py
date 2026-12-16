"""Write the same source facts as those shown on the phone."""
from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="msedge",headless=True)
    page=browser.new_page()
    page.goto((root/'web/index.html').as_uri())
    page.wait_for_selector('.week')
    people=page.evaluate('athletes')
    tables=page.evaluate("""sourceSessions.map(s=>{
     const t=sourcePlan(s)
     return {...s,summary:totals(t),report:t.ids.map(i=>[moves[i].n,targetText(t,i),t.targets[i].detail])}
    })""")
    browser.close()
assert len(tables)==16
out=['# 运动员训练表与原始出处 · 0.10.0','','五人共 16 张表。按来源分别记录动作、组次和单位。视频配表能核对到具体一次训练或演示，媒体整理的方案不代表本人每天实际完成的训练。不同资料不合并推断个人周表。重量留给自己填写。','','在应用中，选中日期 → 运动员 → 公开训练表 → 加入所选日期。单日卡片保留原表入口。','']
for i,a in enumerate(people):
    out+=['## '+a['name'],'','[分化出处 · '+a['period']+']('+a['sources'][0]+')。顺序为 '+' → '.join(a['days'])+'。','']
    if i!=2:out+=['分化资料没有配齐每天的动作与组次。下面的训练表可以单独选用。','']
    for s in tables:
        if s['a']!=i:continue
        out+=['### '+s['name']+' · '+s['summary'],'','['+s['publisher']+' · '+s['edition']+']('+s['url']+')，查看 '+s['section']+'。'+(' [训练视频]('+s['video']+')' if s.get('video') else ''),'',s['scope'],'','| 动作 | 目标 | 说明 |','|---|---|---|']
        out.extend('| '+' | '.join([n,str(q),m or ''])+' |' for n,q,m in s['report'])
        out.append('')
    out+=['[饮食资料 · '+a['stage']+']('+a['sources'][1]+')。'+('仅有食材线索，搭配是应用重组示例。' if i==2 else '仅列一餐资料，未标明重量时应用内的份数是可修改的占位值。'),'']
(root/'release/运动员训练表与出处.md').write_text('\n'.join(out),encoding='utf8')
print(len(tables),'sessions',sum(len(t['rows']) for t in tables),'rows')
