'use strict';
let group=0,search='',equipment='',ath=0;
const fav=i=>db.favorites?.includes(i);
commands.favorite=k=>{
 const list=db.favorites??=[];
 const j=list.indexOf(+k);
 if(j<0)list.push(+k);else list.splice(j,1);
 refresh()
};
const catalogTitle='动作库';
function draft(t=entry('',[]),from='free'){
db.draft={...dup(t),from,forDay:viewDay};group=moves[t.ids[0]]?.g??(t.split==null?0:/股四头|腿/.test(t.name)?4:/肩/.test(t.name)?2:/手臂/.test(t.name)?3:/^.*· 背/.test(t.name)?1:0);equipment='';search='';
go(t.ids.length?'arrange':'pick')
}
function planCopy(t){return {...entry(t.name.trim()||naming(t.ids),t.ids),blocks:dup(t.blocks||{}),targets:dup(t.targets||{}),origin:t.origin,split:t.split,edited:t.edited}}
function addTemplate(t){db.templates.unshift(planCopy(t))}
function planHint(t,i){return t.targets?.[i]||t.blocks?.[i]?.length?targetText(t,i):hint(i)}
function listMoves(browse){
let list='';
const freq=new Map(),mode=equipment==='常练'||equipment==='收藏';
if(equipment==='常练')for(const run of db.logs)for(const i of new Set(run.sets.map(s=>s.i)))freq.set(i,(freq.get(i)||0)+1);
const order=moves.map((_,i)=>i);
if(equipment==='常练')order.sort((a,b)=>(freq.get(b)||0)-(freq.get(a)||0));
order.forEach(i=>{
 const m=moves[i];
 if(!matchesMove(i))return;
 if(equipment==='常练'&&!freq.has(i)||equipment==='收藏'&&!fav(i))return;
 let n=db.draft?.ids.indexOf(i)??-1;
 const control=browse?ic('next'):'<span class="mark">'+(n<0?'＋':n+1)+'</span>';
 list+=btn((browse?'detail:':'toggle:')+i,movePic(i)+'<div class="grow"><b>'+safe(m.n)+'</b><small>'+safe(hint(i))+'</small></div>'+control,'line '+(!browse&&n>=0?'picked':''),'aria-pressed="'+(!browse&&n>=0)+'"')
});
return list||empty(equipment==='常练'?'结束训练后，这里会按训练次数排列动作':equipment==='收藏'?'在动作详情页点收藏，再来这里快速选取':'没有匹配动作，可以自己添加')
}
function pickPage(browse){
title=browse?catalogTitle:display(viewDay)+' · 选动作';
let d=db.draft;
if(!browse)foot=row('<b>已选 '+d.ids.length+' 项</b>',d.ids.length&&viewDay<=date()&&d.from==='free'?link('scheduleDraft','排入 '+display(viewDay)):'',link('arrange', '排序与保存 ›'))+pair(light('custom','自建动作'),green('direct',d.from==='scheduled'?'保存这一天':runHere()?'追加到训练':viewDay>date()?'排入这天':'直接开练',!d.ids.length));
else foot=light('custom','＋ 自建动作');
return `<label class="search">${ic('find')}<input type="search" name="search" placeholder="搜动作或器械，如倒蹬、史密斯" value="${safe(search)}"></label><div class="pills wrap">${groups.map((g,j)=>btn('group:'+j,g,group===j&&!search&&!equipment?'on':'')).join('')}</div>`+
'<div class="row gearLine"><select class="choice" name="equipment" aria-label="筛选动作">'+opts(gearOptions(),equipment)+'</select>'+link('gear','器械分类')+(browse?link('build','新建组合'):link('clear','清空已选'))+'</div>'+
'<div style="margin-top:10px" class="items '+(db.theme==='C'?'tiles':'')+'">'+listMoves(browse)+'</div>'
}
screens.pick=()=>pickPage(false);
screens.catalog=()=>pickPage(true);
screens.custom=()=>{title='自建动作';foot=green('newMove','保存动作');return card(form(input('n','动作名与器械型号','','text','maxlength="42"'),sel('g','肌群',groups.map((x,j)=>[j,x]),group),sel('unit','默认记录口径',units,'总重 kg'),input('description','个人提示')))};
screens.arrange=()=>{
title='编排训练';const d=db.draft;
foot=pair(light('saveTemplate',d.from==='template'?'保存副本':'保存模板',!d.ids.length),green(d.from==='scheduled'?'saveScheduled':'direct',d.from==='scheduled'?'保存这一天':runHere()?'追加到训练':viewDay>date()?'排入这天':'开始训练',!d.ids.length));
return (d.from==='scheduled'?note('修改日程 · '+d.day):d.from==='template'?light('overwrite','保存更改到原模板'):d.from==='cycle'?light('overwriteDay','更新这一天的安排'):'')+(db.theme==='B'?'<div class="planpic"><h2>我的训练</h2></div>':'')+`<label class="titleinput">${ic('edit')}<input name="planName" aria-label="计划名" placeholder="${naming(d.ids)}" maxlength="28" value="${safe(d.name)}"></label>`+
sect('动作顺序 · '+d.ids.length,link('pick','＋ 继续选'))+
'<div class="items">'+d.ids.map((i,j)=>`<div class="line arr" data-index="${j}">${sym('grip','grip','拖动','grip')}<button data-a="block:${i}" class="grow"><span class="grow"><b>${j+1}　${safe(moves[i].n)}</b><small>${safe(planHint(d,i))}</small></span></button><div class="tools">${sym('rise:'+j,'up','上移','',!j)}${sym('lower:'+j,'down','下移','',j===d.ids.length-1)}${sym('unpick:'+j,'remove','移除')}</div></div>`).join('')+'</div>'+
note('点动作预排重量、次数和组别。拖动手柄或用箭头排序。')+(d.from==='scheduled'?note('修改仅影响 '+d.day):pair(dateInput(),link('scheduleDraft','加入该日安排')))
};
function reorder(a,b){
let ids=db.draft.ids;if(a===b||b<0||b>=ids.length)return;
ids.splice(b,0,ids.splice(a,1)[0]);refresh()
}
let drag;
app.onpointerdown=e=>{let b=e.target.closest('.grip');if(!b)return;let r=b.closest('.arr');drag={a:+r.dataset.index,b:+r.dataset.index};r.classList.add('drag');b.setPointerCapture(e.pointerId)};
app.onpointermove=e=>{if(!drag)return;let r=document.elementFromPoint(e.clientX,e.clientY)?.closest('.arr');if(!r)return;$('.drop')?.classList.remove('drop');drag.b=+r.dataset.index;r.classList.add('drop')};
app.onpointerup=app.onpointercancel=e=>{if(!drag)return;let {a,b}=drag;drag=null;app.querySelectorAll('.drop,.drag').forEach(t=>t.classList.remove('drop','drag'));if(e.type==='pointerup')reorder(a,b)};
screens.plan=()=>{
title='计划';const c=current();
return datePanel()+(c?card(line('cycle:'+c.id,'cal',c.name,(c.paused?'暂停中':'第 '+(c.pos+1)+' 天')+' · '+c.days[c.pos].name)):'')+
sect('我的循环',link('newCycle','＋ 新建循环'))+card(db.cycles.map(t=>line('cycle:'+t.id,'plan',t.name,(t.mode==='week'?'每周':'滚动')+' · '+t.days.length+' 天')).join('')||note('可按星期安排，或滚动执行任意天数。'),line('athletes','lib','运动员训练库','查看组次、原文与日期安排'))+
sect('单日模板',link('build','＋ 新建'))+card(db.templates.map(t=>line('template:'+t.id,'gym',t.name,t.ids.length+' 个动作')).join('')||note('自由组合后可另存为模板。'))+
sect('餐单与日期')+card(line('meals','meal','我的餐单',db.mealTemplates.length+' 个常用组合'),line('calendar','cal','按日期安排','训练、饮食和休息'))
};
screens.template=()=>{
title='单日模板';const t=find(db.templates,args);
foot=pair(light('editTemplate','编辑模板'),green('startTemplate',runHere()?'追加动作':viewDay>date()?'加入所选日期':'直接开练'));
return card('<h2>'+safe(t.name)+'</h2>',attribution(t),t.ids.map(i=>line('detail:'+i,equip(i),moves[i].n,planHint(t,i))).join(''))+sect('安排到日期')+pair(dateInput(),green('schedule','添加安排'))+btn('dropTemplate','删除模板','warn wide')
};
screens.newCycle=()=>{
title='新建循环';const c=db.cycleDraft;
foot=green('saveCycle','保存循环',!c.days.length);
return form(input('cycleName','名字',c.name),sel('cycleMode','执行方式',[['roll','滚动循环'],['week','星期一至星期日']],c.mode),
card(c.days.map((d,i)=>row('<span class="grow">'+(c.mode==='week'?weekdays[i]||'超出七天':'第 '+(i+1)+' 天')+'　'+safe(d.name)+'</span>',sym('rmDay:'+i,'remove','移除日程'))).join('')||note('按希望执行的顺序添加模板，允许重复。')),
light('pushDay:rest','＋ 休息日'),db.templates.map(t=>light('pushDay:'+t.id,'＋ '+safe(t.name))).join('')||link('build','先建立一个训练模板'))
};
function weekly(c,d=date()){if(c?.mode==='week')c.pos=(new Date(d+'T12:00:00').getDay()+6)%7}
screens.cycle=()=>{
title='训练循环';const c=find(db.cycles,args),active=c===current();
foot=active?pair(light('pause',c.paused?'恢复':'暂停'),green('advance',c.mode==='week'?'查看今天':'进入下一天')):green('activate','启用这套计划');
return card('<h2>'+safe(c.name)+'</h2>',light('scheduleSeries:'+c.id,'选起始日，排入日历'),note((c.mode==='week'?'按星期':'按轮次')+' · '+(active?(c.paused?'已暂停':'正在使用'):'未启用')))+
(c.mode==='roll'?note('点开某一天可调到当前，或与当前日互换。'):note('按自然周推进，单日插练不改变排期。'))+
c.days.map((d,i)=>btn('cycleDay:'+i,'<span class="daynum">'+(c.mode==='week'?weekdays[i]:pad(i+1))+'</span><span class="grow"><b>'+safe(d.name)+'</b><small>'+(totals(d))+'</small></span>'+(c.pos===i?pill('当前'):'')+ic('next'),'line')).join('')+btn('dropCycle','删除循环','warn wide')
};
let pickedCycle;
screens.cycleDay=()=>{
const c=find(db.cycles,pickedCycle),d=c.days[+args];
title='第 '+(+args+1)+' 天';
return card('<h2>'+safe(d.name)+'</h2>',exerciseRows(d)+attribution(d)+pair(dateInput(),green('dateCycleDay',d.rest?'安排休息':'加入所选日期')))+
(c.mode==='roll'?'<div class="sect">'+pair(light('jumpDay','移至这一天'),light('swapDay','与当前日互换'))+'</div>':'')+
(!d.rest?link('changeDay','编辑这一天的动作'):'')+(d.rest||!d.ids.length?'':pair(light('copyDay','另存单日模板'),green('cycleStart','单独开练')))
};
screens.lib=()=>{title='资料库';return card(line('catalog','gym','动作库',moves.length+' 项 · 肌群 / 器械'),line('gear','plan','按器械选动作','自由重量、固定器械与有氧'),line('athletes','lib','运动员',sourceSessions.length+' 张训练表 · 分化 · 饮食 · 出处'),line('foods','meal','食物库','份量、标签与常用包装'))};
function scheduleNewCycle(name,days,mode='roll'){
const c={id:uid(),name,days:dup(days).map(d=>({...d,id:uid()})),mode,pos:0,paused:false};weekly(c);db.cycles.unshift(c);db.cycleDraft=null;tab('plan');go('cycle',c.id)
}
function launch(t,advance=null){
if(t.rest)return commands.restDay();
if(!t.ids.length)return draft(t,advance?.schedule?'scheduled':advance?.cycle?'activeDay':'free');
if(viewDay>date())return assign(t);
if(db.run&&!runHere())return notify('请先结束 '+display(db.run.day)+' 的训练，或仅保存日程');
if(resting())return ask('取消所选日期的休息并开始训练？',()=>{clearRest(viewDay);startRun(t,advance)});

if(db.run){return ask('已有训练进行中。将新动作追加到这次训练，保留已经记录的组？',()=>{for(const i of t.ids)if(!db.run.ids.includes(i)){if(t.blocks?.[i])db.run.blocks[i]=dup(t.blocks[i]);if(t.targets?.[i]){db.run.targets??={};db.run.targets[i]=dup(t.targets[i])}}const first=t.ids.find(i=>!db.run.ids.includes(i))??t.ids[0];db.run.ids=[...new Set(db.run.ids.concat(t.ids))];setMove(first);if(t===db.draft)db.draft=null;tab('work')})}

startRun(t,advance)
}
Object.assign(commands,{
 build:()=>draft(), pick:()=>go('pick'), arrange:()=>go('arrange'),
 catalog:()=>{group=0;search=equipment='';go('catalog')},
 group:k=>{group=+k;search='';equipment='';render()},
 direct:()=>db.draft.from==='scheduled'?commands.saveScheduled():launch(db.draft,db.draft.from==='activeDay'?{cycle:current().id,day:db.draft.id}:db.draft.from==='preview'&&db.draft.id===nextPlan()?.id?planSource(nextPlan()):null), clear:()=>{db.draft.ids=[];db.draft.name='';db.draft.blocks={};render()},
 toggle:k=>{let a=db.draft.ids,j=a.indexOf(+k);if(j<0)a.push(+k);else a.splice(j,1);refresh()},
 rise:k=>reorder(+k,k-1),lower:k=>reorder(+k,+k+1),unpick:k=>{db.draft.ids.splice(k,1);refresh()},
 custom:()=>go('custom'),newMove:()=>{const n=get('n');if(!n||moves.some(m=>m.n===n))return notify('请输入未重复的名称');
 const m={n,g:+get('g'),unit:get('unit'),note:get('description')};db.custom.push(m);moves.push(m);group=m.g;search=equipment='';
 if(stack[stack.length-1][0]==='pick')db.draft.ids.push(moves.length-1);back()},
 saveTemplate:()=>{if(db.draft.ids.length){addTemplate(db.draft);db.draft=null;notify('已另存到计划');tab('plan')}},
 scheduleDraft:()=>db.draft.ids.length?assign(db.draft):notify('先选择动作'),
 template:k=>go('template',k),editTemplate:()=>draft(find(db.templates,args),'template'),
 startTemplate:()=>launch(find(db.templates,args)),schedule:()=>assign(find(db.templates,args)),
 dropTemplate:()=>ask('删除模板？原有安排和历史会保留。',()=>{remove(db.templates,args);tab('plan')}),
 newCycle:()=>{db.cycleDraft??={name:'我的循环',days:[],mode:'roll'};go('newCycle')},
 pushDay:k=>{db.cycleDraft.days.push(k==='rest'?{...entry('休息'),rest:true}:dup(find(db.templates,k)));refresh()},
 rmDay:k=>{db.cycleDraft.days.splice(k,1);refresh()},
 saveCycle:()=>{const c=db.cycleDraft;if(c.mode==='week'&&c.days.length!==7)return notify('星期模式需要正好七天');
 if(!c.days.length||!c.name.trim())return notify('请填写名字和安排');scheduleNewCycle(c.name,c.days,c.mode)},
 cycle:k=>go('cycle',k),activate:()=>{db.activeCycle=args;let c=current();weekly(c);c.paused=false;viewDay=date();tab('home')},
 pause:()=>{current().paused=!current().paused;render()},
 advance:()=>{let c=current();if(c.mode==='week'){viewDay=date();tab('home')}else{c.pos=(c.pos+1)%c.days.length;render()}},
 cycleDay:k=>{pickedCycle=args;go('cycleDay',k)},
 jumpDay:()=>{find(db.cycles,pickedCycle).pos=+args;back()},
 swapDay:()=>{let c=find(db.cycles,pickedCycle);[c.days[c.pos],c.days[+args]]=[c.days[+args],c.days[c.pos]];back()},
 copyDay:()=>{addTemplate(find(db.cycles,pickedCycle).days[+args]);tab('plan')},
 cycleStart:()=>launch(find(db.cycles,pickedCycle).days[+args]),
 dropCycle:()=>ask('删除这套循环？已完成的训练会保留。',()=>{if(args===db.activeCycle)db.activeCycle=null;remove(db.cycles,args);tab('plan')}),
 athletes:()=>go('athletes'),athlete:k=>{ath=+k;go('athlete')},
 source:k=>openSource(athletes[ath].sources[k])
});

function planSource(t){
 if(t===inCycle())return {cycle:current().id,day:t.id};
 if(t===currentDayPlan())return {schedule:t.id};
 return null
}
function blockAt(i,delta=0){
 let r=db.run,remaining=r.sets.filter(s=>s.i===i).length+delta;
 for(const b of r.blocks?.[i]||[]){if(remaining<b.count)return b;remaining-=b.count}
 return null
}
let blockUnit;
screens.block=()=>{
 const d=db.draft,i=+args,b=d.blocks?.[args]||[],u=blockUnit,prev=b[b.length-1]||lastOf(historyFor(i,u));
 title=moves[i].n;
 foot=pair(light('back','返回编排'),green('appendBlock','添加预排'));
 return line('detail:'+i,'lib','动作教学与历史',hint(i))+(d.targets?.[i]?info('原表 · '+targetText({...d,blocks:{}},i)):'')+
 (b.length?card(b.map((a,j)=>row('<span class="grow">'+a.kind+' · '+(a.chooseWeight?a.reps+' 次':spec(a))+'　'+a.count+' 组</span>',sym('rmBlock:'+j,'remove','移除'))).join('')):note('可以先排热身，再依次添加顶组和回退。实际训练仍可改动。'))+
 form(pair(sel('blockUnit','负重口径',units,u),sel('blockKind','组别',kinds.slice(0,4),'工作')),
 noWeight(u)?'':num('blockW',u+' · 留空开练时填',prev?.chooseWeight?'':prev?.w??''),pair(num('blockN','连续组数',1),num('blockR',timed(u)?u:'每组次数',prev?.reps??5)))
};
Object.assign(commands,{
 block:i=>{blockUnit=db.draft.blocks?.[i]?.[0]?.unit||weightUnit(+i);go('block',i)},
 appendBlock:()=>{
  const count=+get('blockN'),w=+get('blockW'),reps=+get('blockR');
  if(!Number.isInteger(count)||count<=0||count>100||!acceptable(w,reps))return notify('请填写组数、重量和次数');
  const d=db.draft;d.blocks??={};d.blocks[args]??=[];
  d.blocks[args].push({count,w,chooseWeight:!noWeight(blockUnit)&&!get('blockW'),reps,unit:blockUnit,kind:get('blockKind')});render();notify('已加入预排')
 },
 rmBlock:j=>{db.draft.blocks[args].splice(+j,1);render()},
 overwrite:()=>{const t=find(db.templates,db.draft.id);if(!t||!db.draft.ids.length)return notify('先选择动作，或另存新模板');
  Object.assign(t,planCopy(db.draft),{id:db.draft.id});db.draft=null;tab('plan');notify('已更新，已有日程保持原样')},
 changeDay:()=>{draft(find(db.cycles,pickedCycle).days[+args],'cycle');db.draft.parent=pickedCycle},
 overwriteDay:()=>{const d=db.draft;const c=find(db.cycles,d.parent||pickedCycle),t=c?.days.find(x=>x.id===d.id);
  if(!t||!d.ids.length)return notify('请选择新动作或另存模板');
  Object.assign(t,planCopy(d),{id:d.id});db.draft=null;tab('plan');go('cycle',c.id)}
});
