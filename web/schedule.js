'use strict';
const onDay=d=>db.scheduled.filter(t=>t.day===d);
const waiting=d=>onDay(d).filter(t=>!t.done);
const blocked=d=>resting(d)||onDay(d).length||here(db.logs,d).length||db.run?.day===d;
function clearRest(d){
 db.rests=db.rests.filter(x=>x!==d);delete db.restBatches[d]
}
function setRest(){
 const day=viewDay;
 if(db.run?.day===day)return notify('请先结束当天进行中的训练');
 const apply=()=>{
  const already=resting(day);
  if(!already)db.rests.push(day);
  if(!already&&day===date()&&current()?.mode==='roll'&&inCycle()?.rest)current().pos=(current().pos+1)%current().days.length;
  tab('home');notify(display(day)+' 已设为休息日')
 };
 if(waiting(day).length||here(db.logs).length)return ask(display(day)+' 设为休息日？当天安排会保留并暂停，已记训练和饮食不变。',apply);
 apply()
}
function assign(t){
 const day=viewDay;
 if(t.rest)return setRest();
 const skeletal=waiting(day).find(v=>v.ids.length===0&&v.split===sourceFor(t.origin)?.a&&v.split!=null);
 const done=()=>{
  clearRest(day);
  const x={...planCopy(t),day};
  if(skeletal)Object.assign(skeletal,x,{id:skeletal.id,edited:true});
  else db.scheduled.push(x);
  if(t===db.draft)db.draft=null;
  tab('home');notify('已排入 '+display(day)+' · '+totals(x))
 };
 if(skeletal&&!resting())return ask('用这张训练表填入「'+skeletal.name+'」？仅修改 '+display(day)+'，原始分化仍保留。',done);
 if(resting())return ask(display(day)+' 是休息日。取消休息并加入这次训练？原有安排会继续保留。',done);
 if(waiting(day).some(v=>v.name===t.name&&String(v.ids)===String(t.ids)))return ask('当日已有同名安排，仍要再加一次？',done);
 done()
}
function seriesRows(){
 if(args==='ath')return athletes[ath].days.map((_,j)=>splitDay(ath,j));
 const c=find(db.cycles,args);
 const start=c.mode==='week'?(new Date(viewDay+'T12:00:00').getDay()+6)%7:0;
 return c.days.map((_,i)=>c.days[(i+start)%c.days.length])
}
screens.series=()=>{
 title='整轮排期';
 const plans=seriesRows(),name=args==='ath'?athletes[ath].name:find(db.cycles,args).name;
 const free=plans.filter((t,j)=>!blocked(offset(viewDay,j))).length;
 foot=green('confirmSeries','加入 '+free+' 天安排',!free);
 return row('<b>起始日期</b>',dateInput())+sect(safe(name))+note('按下表排一轮。已有安排、训练或休息的日期会跳过，后续日期不顺延。')+
 card(plans.map((t,j)=>{
 const d=offset(viewDay,j);
 return '<div class="line"><small>'+display(d)+'<br>'+chineseDay(d)+'</small><div class="grow"><b>'+safe(t.name)+'</b><small>'+totals(t)+'</small></div>'+pill(blocked(d)?'跳过':t.rest?'休':'加入')+'</div>'
 }).join(''))+(plans.some(t=>!t.rest&&!t.ids.length)?note('仅有部位的日期需自行添加动作。'):'')
};
function placeSeries(){
 const batch=uid(),rows=seriesRows();let count=0,start;
 rows.forEach((t,j)=>{
  const d=offset(viewDay,j);if(blocked(d))return;
  start??=d;count++;
  if(t.rest){db.rests.push(d);db.restBatches[d]=batch}
  else db.scheduled.push({...planCopy(t),day:d,batch})
 });
 if(!count)return notify('没有空闲日期');
 viewDay=start;db.lastSeries=batch;tab('home');notify('已排入 '+count+' 天 · 跳过 '+(rows.length-count)+' 天')
}
function weekRow(){
 const start=offset(viewDay,-((new Date(viewDay+'T12:00:00').getDay()+6)%7));
 return '<div class="week days">'+Array.from({length:7},(_,i)=>{
 const d=offset(start,i),mark=db.run?.day===d?'练中':resting(d)?'休':waiting(d).length?'计划':here(db.logs,d).length?'已练':here(db.meals,d).length?'餐':'';
 return btn('day:'+d,'<small>'+weekdays[i][1]+'</small><b>'+Number(d.slice(8))+'</b><span>'+mark+'</span>',(viewDay===d?'active ':'')+(resting(d)?'offday':''))
 }).join('')+'</div>'
}
function options(){
 return '<div class="dayTools">'+btn('build',ic('plus')+'自由组合')+btn('athletes',ic('gym')+'运动员')+btn(resting()?'unrest':'restDay',ic('clock')+(resting()?'取消休息':'设为休息'))+'</div>'
}
function scheduleCard(t){
 const live=runHere()?.source?.schedule===t.id,paused=resting()&&!t.done;
 const label=t.done?'已完成':live?'训练中':paused?'已暂停':'已排入';
 const edit=link('editScheduled:'+t.id,t.ids.length?'修改当天':'补充动作');
 const actions=t.done?light('report:'+t.done,'查看已完成记录'):live?green('work','继续训练 · '+sessionStats(runHere())):
 row(edit+link('unschedule:'+t.id,'移除'),paused?link('unrest','恢复安排'):!t.ids.length?link('athletes','选训练表'):viewDay>date()?link('saveCopy:'+t.id,'另存模板'):btn('scheduled:'+t.id,'开始训练','smallGo'));
 return '<div class="panel dated">'+row('<div class="grow"><h3>'+safe(t.name)+'</h3><small>'+totals(t)+'</small></div>',pill(label))+
 (t.ids.length?exerciseRows(t,true):note('这个日期只排了训练部位。可补充自己的动作。'))+attribution(t)+
 '<div class="controls">'+actions+'</div></div>'
}
function hero(){
 const r=runHere(),t=nextPlan(),done=here(db.logs).length;
 if(r&&r.source?.schedule&&onDay(viewDay).some(t=>t.id===r.source.schedule))return '';
 if(r)return card(row('<b>'+safe(r.name)+'</b>',pill('训练中')),note(sessionStats(r)),pair(green('work','继续训练'),light('build','追加动作')));
 if(resting())return '<div class="panel breakDay"><h2>休息日</h2>'+note(waiting(viewDay).length?'训练安排已暂停。取消休息可恢复。':'当天不安排训练，饮食和身体记录照常。')+'</div>';
 if(onDay(viewDay).length)return '';
 if(t)return card(row('<b>'+safe(t.name)+'</b>',pill('循环建议')),note(current().name+' · '+totals(t)),exerciseRows(t),attribution(t),green('begin',t.rest?'确认休息':t.ids.length?'开始训练':'补充动作'));
 if(done)return '';
 const quick=isToday()&&db.templates[0];
 return '<div class="card hero free">'+(db.theme==='B'?'':barbell(db.theme))+'<div class="kicker">'+ic('gym')+'还没有训练安排</div><h2>'+(isToday()?'今天练什么':viewDay>date()?'提前排训练':'补记这一天')+'</h2>'+
 pair(green('build',viewDay>date()?'选动作':'自由组合'),light('plan','从计划添加'))+'</div>'+
 (quick?line('begin','play','快速开始 · '+quick.name,'最近模板，尚未排入日程'):'')
}
function datePanel(){
 const batch=db.lastSeries;
 const other=db.run&&!runHere()?link('work','返回 '+display(db.run.day)+' 的训练'):'';
 return row(dateInput(),link('calendar','查看日程'))+weekRow()+options()+onDay(viewDay).map(scheduleCard).join('')+
 (resting()?note('休息日'):!onDay(viewDay).length?note('这一天还没有排入训练'):'')+other+
 (batch&&(db.scheduled.some(t=>t.batch===batch&&!t.done)||Object.values(db.restBatches).includes(batch))?link('undoSeries','撤回最近一轮未开始的安排'):'')
}
screens.home=()=>{
 const r=runHere(),list=onDay(viewDay);
 const intro='<div class="row intro"><div class="date-title"><h1>'+(isToday()?'今天':display(viewDay))+'</h1><b>'+(isToday()?display(viewDay)+'　':'')+chineseDay(viewDay)+'</b></div><div class="tools">'+(!isToday()?link('today','今天'):'')+sym('calendar','cal','日历')+'</div></div>';
 const firstFood=db.theme==='C'&&!list.length&&!resting()&&!r;
 const dayUI=weekRow()+row(link('prevWeek','‹ 上周'),link('calendar',viewDay),link('nextWeek','下周 ›'))+(firstFood?nutritionCard():'')+
 (list.length||r||resting()||here(db.logs).length||nextPlan()?options():row(link('athletes','＋ 从运动员计划选择'),link('restDay','设为休息日')))+
 hero()+list.map(scheduleCard).join('')+
 (db.run&&!r?link('work','返回 '+display(db.run.day)+' 进行中的训练'):'')+
 (db.draft?.ids.length&&!r?line('arrange','plan','继续编排',db.draft.ids.length+' 项未保存'):'');
 return intro+dayUI+(firstFood?'':nutritionCard())+
 (here(db.menu).filter(m=>!m.done).map(m=>line('menuOpen:'+m.id,'meal',m.name,'计划餐食 · 未计入摄入')).join(''))+
 '<div class="card slot">'+dayContent()+line('body','scale','身体记录','称重、精力与训练感受')+'</div>'+row(link('calendar','查看日程'),link('settings','设置与备份'))
};
screens.calendar=()=>{
 title='日程';const start=offset(viewDay,-3);
 return row(dateInput(),link('today','回到今天'))+options()+card(Array.from({length:7},(_,j)=>{
  const d=offset(start,j),a=here(db.logs,d).map(t=>t.name+' · '+t.status);
  if(resting(d))a.unshift('休息日');
  if(db.run?.day===d)a.unshift('训练中');
  for(const t of waiting(d))a.push(t.name+' · '+(resting(d)?'已暂停':totals(t)));
  if(here(db.meals,d).length)a.push(here(db.meals,d).length+' 餐');
  return line('day:'+d,d===viewDay?'check':'cal',display(d)+'　'+chineseDay(d),a.join(' / ')||'未安排')
 }).join(''))+sect(display(viewDay)+' 的安排',link('plan','从模板添加'))+onDay(viewDay).map(scheduleCard).join('')
};
Object.assign(commands,{
 restDay:setRest,unrest:()=>{clearRest(viewDay);tab('home')},
 prevWeek:()=>commands.day(offset(viewDay,-7)),nextWeek:()=>commands.day(offset(viewDay,7)),
 scheduleSeries:k=>go('series',k),confirmSeries:placeSeries,
 undoSeries:()=>ask('撤回最近一次整轮排期？已开始的训练和实绩会保留。',()=>{
  const b=db.lastSeries;
  db.scheduled=db.scheduled.filter(t=>t.batch!==b||t.done||db.run?.source?.schedule===t.id||db.logs.some(l=>l.source?.schedule===t.id));
  for(const d of Object.keys(db.restBatches))if(db.restBatches[d]===b)clearRest(d);
  db.lastSeries=null;tab('plan')
 }),
 dateCycleDay:()=>assign(find(db.cycles,pickedCycle).days[+args]),
 scheduled:id=>launch(find(db.scheduled,id),{schedule:id}),
 saveCopy:id=>{addTemplate(find(db.scheduled,id));notify('已另存为单日模板')},
 editScheduled:id=>draft(find(db.scheduled,id),'scheduled'),
 saveScheduled:()=>{
  const d=db.draft,t=find(db.scheduled,d.id);
  if(!t||!d.ids.length||t.done)return notify('请检查安排和所选动作');
  Object.assign(t,planCopy(d),{id:d.id,edited:true});viewDay=t.day;db.draft=null;tab('home');notify('只修改了 '+display(viewDay))
 },
 unschedule:id=>ask('移除这一天的训练安排？原始模板和记录会保留。',()=>{remove(db.scheduled,id);render()})
});

function selectedMove(){
 const [id,n]=args.split('_');return [find(db.scheduled,id),+n]
}
let dayUnit;
screens.dayMove=()=>{
 const [t,i]=selectedMove(),target=t.targets?.[i],blocks=t.blocks?.[i]||[],b=blocks[0],u=dayUnit;
 const live=runHere()?.source?.schedule===t.id,canStart=!resting()&&viewDay<=date()&&!db.run;
 title=moves[i].n;
 foot=live?green('launchMove','继续该动作'):canStart?pair(light('saveMove','只保存计划'),green('beginMove','保存并开练')):green('saveMove','保存到 '+display(t.day));
 const old=lastOf(historyFor(i,u,t.day));
 return row('<b>'+display(t.day)+' · '+safe(t.name)+'</b>',link('detail:'+i,'动作详情'))+
 card(note('当日计划'),'<h3>'+safe(targetText(t,i))+'</h3>',target?note(target.detail):'',attribution(t))+
 (live?'':card(form(sel('dayUnit','记录口径',units,u),
 pair(num('dayCount','计划组数',b?.count??(parseInt(target?.sets,10)||'')),num('dayReps',timed(u)?'每组'+u:'每组次数',b?.reps??(parseInt(target?.reps,10)||''))),
 noWeight(u)?'':num('dayWeight',u+' · 可留空',b?.unit===u&&!b.chooseWeight?b.w:''),
 note(old?'上次 '+spec(old):'没有同口径记录'),
 note('保存后只改这一天。范围默认显示第一个数值，原表可随时核对。'))))+
 (canStart?light('launchMove','按原安排开始，不修改'):'')
};
function launchChosen(){
 const [t,i]=selectedMove();
 if(runHere()?.source?.schedule===t.id){setMove(i);tab('work');return}
 if(db.run||resting()||t.day>date()||t.done)return notify('请检查当天状态');
 viewDay=t.day;startRun(t,{schedule:t.id});setMove(i);tab('work')
}
function saveChosen(begin){
 const [t,i]=selectedMove(),w=+get('dayWeight'),reps=+get('dayReps'),count=+get('dayCount'),unit=dayUnit;
 if(!Number.isInteger(count)||count<=0||count>100||!acceptable(w,reps))return notify('请核对组次和重量');
 const save=()=>{
  t.blocks??={};
  t.blocks[i]=[{unit,w,chooseWeight:!noWeight(unit)&&!get('dayWeight'),kind:'工作',count,reps}];
  t.edited=true;
  if(begin)launchChosen();else {back();notify('只修改了 '+display(t.day)+' · '+moves[i].n)}
 };
 if(t.blocks?.[i]?.length)return confirm('用当前设置替换这一天该动作的预排组？')&&save();
 save()
}
Object.assign(commands,{
 dayMove:k=>{const [id,i]=k.split('_');dayUnit=find(db.scheduled,id).blocks?.[i]?.[0]?.unit||weightUnit(+i);go('dayMove',k)},
 launchMove:launchChosen,saveMove:()=>saveChosen(false),beginMove:()=>saveChosen(true)
});

