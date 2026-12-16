'use strict';
const kinds=['工作','热身','顶组','回退','失败'];
let lastTap=0;
function startRun(t,source){
 db.run={...planCopy(t),day:viewDay,time:clock(),started:Date.now(),sets:[],planned:{},values:{},at:t.ids[0],source,until:0,note:''};
 db.draft=null;setMove(t.ids[0]);tab('work')
}
function setMove(i,unit=db.run.values[i]?.unit||db.run.blocks?.[i]?.[0]?.unit||weightUnit(i)){
 let r=db.run;r.at=i;
 if(!r.values[i]||r.values[i].unit!==unit){
  const plan=blockAt(i),goal=r.targets?.[i];
  const v=(plan?.unit===unit?plan:null)||r.sets.slice().reverse().find(x=>x.i===i&&x.unit===unit)||lastOf(historyFor(i,unit,r.day));
  r.values[i]={unit,w:v?.chooseWeight?(lastOf(historyFor(i,unit,r.day))?.w??''):v?.w??0,reps:(goal?.reps&&!plan&&timed(unit)===(goal.unit!=='次')&&!r.sets.some(s=>s.i===i))?parseInt(goal.reps,10):v?.reps??(unit==='秒'?30:unit==='分钟'?20:5),kind:v?.kind==='失败'?'工作':v?.kind||'工作'}
 }
}
function stepper(k,n,v,d){return `<div><small>${safe(n)}</small><input type="number" step="any" min="0" name="${k}" inputmode="decimal" aria-label="${safe(n)}" value="${v}">${pair(btn('less:'+k,'− '+d),btn('more:'+k,'＋ '+d))}</div>`}
function sessionStats(t){
 const finished=t.sets.filter(s=>s.kind!=='失败');
 return finished.length+' 组 · '+sum(finished.filter(s=>!timed(s.unit)).map(s=>s.reps))+' 次'+(finished.length<t.sets.length?' · 另有失败 '+(t.sets.length-finished.length)+' 组':'')
}
function displayTimer(){
 const t=$('[data-rest]');if(!db.run||!t)return;
 const left=Math.max(0,Math.ceil((db.run.until-Date.now())/1000));
 t.textContent=db.run.until?(left?'组间休息　'+pad(Math.floor(left/60))+':'+pad(left%60):'休息结束'):'组间休息　'+db.prefs.rest+' 秒'
}
function workLog(t,i){
 return t.sets.filter(s=>s.i===i).map((s,k)=>btn('editSet:'+s.id,'<small>'+(k+1)+' · '+s.kind+'</small><b class="grow">'+safe(spec(s))+'</b>'+safe(s.note||'')+ic('edit'),'line')).join('')
}
screens.work=()=>{
 let r=db.run;title='训练中';if(!r)return empty('当前没有训练');
 const i=r.at,x=r.values[i],h=historyFor(i,x.unit,r.day),count=r.sets.filter(s=>s.i===i).length,d=db.prefs.steps[i]||2.5;
 const summary=h?display(h.day)+'　'+h.sets.map(y=>spec(y)).join('，'):'暂无相同口径记录';
 const heading=`<div class="pills moves">${r.ids.map((k,j)=>btn('move:'+k,(j+1)+' '+safe(moves[k].n),k===i?'on':'')).join('')}${btn('build','＋ 添加')}</div>`;
 foot=row(link('stop','结束训练'),r.sets.length?link('undo','撤销末组 · '+safe(moves[r.sets[r.sets.length-1].i].n)):'')+green('set',ic('check')+'完成一组');
 return heading+row('<h2 class="grow">'+safe(moves[i].n)+'</h2>',link('detail:'+i,'动作详情'))+
 (r.targets?.[i]&&!r.blocks?.[i]?.length?info('原表 · '+targetText(r,i)+(r.targets[i].detail?'　'+r.targets[i].detail:'')):'')+note('上次　'+summary)+row('<select class="choice" aria-label="负重口径" name="unit">'+opts(units,x.unit)+'</select>',link('batch','预排组数'), '')+
 `<div class="sect"><h3>第 ${count+1} 组</h3><select class="choice" aria-label="组别" name="kind">${opts(kinds,x.kind)}</select></div>`+
 '<div class="pair step">'+(noWeight(x.unit)?'':stepper('w',x.unit,x.w,d))+stepper('reps',timed(x.unit)?x.unit:'次数',x.reps,1)+'</div>'+
 '<div class="row inner" style="margin-top:12px"><span data-rest></span>'+link('timer',r.until?'结束休息':'开始计时')+'</div>'+
 (r.blocks?.[i]?.length?info('预排 · '+planHint(r,i)):'')+(r.planned[i]?info('计划 '+r.planned[i].count+' 组　每组 '+safe(spec(r.planned[i]))+' · 实际记录 '+count+' 组'):'')+
 row('<b>本次记录</b>',link('build','＋ 添加动作'))+
 (count?card(workLog(r,i)):note('选好重量和次数后，点击完成一组。'))+
 note('发生日期 '+r.day+'　开始于 '+r.time)
};
screens.batch=()=>{
 title='预排组数';const r=db.run,x=r.values[r.at],a=r.planned[r.at];
 foot=green('batchSave','设为待完成组');
 return card(form('<b>'+safe(moves[r.at].n)+'</b>',num('count','组数',a?.count||5),
 noWeight(x.unit)?'':num('bw',x.unit,x.w),
 num('br',timed(x.unit)?x.unit:'每组次数',x.reps),num('step','重量步进',db.prefs.steps[r.at]||2.5),
 note('计划不会计入实际完成的训练量。')))
};
screens.stop=()=>{
 title='结束本次训练';const r=db.run;
 foot=pair(light('back','继续练'),green('finish','保存训练',!r.sets.length));
 return card(form('<h2>'+safe(r.name)+'</h2>',sessionStats(r),
 sel('ended','完成状态',['完成','中断'],'完成'),input('reason','感受或中断原因',r.note),
 note('只保留已记录的组。标为中断时会保留循环位置。')))+
 btn('discard','放弃整次训练','wide warn')
};
let editRef;
function record(){return editRef.run?db.run:find(db.logs,editRef.log)}
screens.editSet=()=>{
 title='修改记录';const t=record(),x=find(t.sets,args);
 foot=green('applySet','保存修改');
 return card(form('<h3>'+safe(moves[x.i].n)+'</h3>',sel('type','组别',kinds,x.kind),noWeight(x.unit)?'':num('sw',x.unit,x.w),num('sr',timed(x.unit)?x.unit:'次数',x.reps),input('setNote','备注',x.note)))+btn('deleteSet','删除这一组','warn wide')
};
screens.report=()=>{
 const t=find(db.logs,args);title='训练记录';if(!t)return empty('这次训练已删除');
 foot=pair(light('reuse','另存模板'),green('repeat',db.run?'追加到训练':'再练一次'));
 return card('<h2>'+safe(t.name)+'</h2>',note(t.day+'　'+t.time+'　'+t.status),'<b>'+sessionStats(t)+'</b>',note(t.note||''))+
 attribution(t)+t.ids.map(i=>sect(moves[i].n)+(t.targets?.[i]?note('目标 '+targetText(t,i)):'')+(t.blocks?.[i]?.length?note('计划 '+planHint(t,i)):'')+(t.planned[i]?note('预排 '+t.planned[i].count+' 组 · '+spec(t.planned[i])):'')+
 (workLog(t,i)||note('没有实际组次'))).join('')+btn('deleteLog','删除本次训练','warn wide')
};
function acceptable(w,r,k='工作'){
 return Number.isFinite(w)&&w>=0&&w<1e5&&Number.isInteger(r)&&r>=(k==='失败'?0:1)&&r<=86400
}
function adjust(k,sign){const r=db.run,v=r.values[r.at],d=k==='w'?(db.prefs.steps[r.at]||2.5):1;
v[k]=fmt(Math.max(0,(+v[k]||0)+sign*d));refresh()}
Object.assign(commands,{
 begin:()=>{if(runHere())return tab('work');let t=nextPlan()||(isToday()&&!resting()?db.templates[0]:null);if(!t)return draft();launch(t,planSource(t))},
 move:k=>{setMove(+k);render()},more:k=>adjust(k,1),less:k=>adjust(k,-1),
 set:()=>{
  const r=db.run,v=r.values[r.at];const w=noWeight(v.unit)?0:+v.w;
  if((!noWeight(v.unit)&&v.w==='')||v.reps===''||!acceptable(w,+v.reps,v.kind))return notify('请核对重量和次数');
  if(Date.now()-lastTap<420)return;lastTap=Date.now();
  r.sets.push({...v,w,reps:+v.reps,i:r.at,id:uid(),time:clock()});r.until=db.prefs.rest?Date.now()+db.prefs.rest*1000:0;
  const now=blockAt(r.at),prev=blockAt(r.at,-1);
  if(now&&now!==prev)r.values[r.at]={...now,w:now.chooseWeight?(now.unit===v.unit?w:''):now.w};
  refresh();notify('已记录　'+spec(r.sets[r.sets.length-1]))
 },
 undo:()=>{const r=db.run,x=r.sets.pop();r.until=0;
 if(x){r.at=x.i;r.values[x.i]={kind:x.kind,unit:x.unit,w:x.w,reps:x.reps}}render();notify('已撤销最后一组')},
 timer:()=>{db.run.until=db.run.until?0:Date.now()+db.prefs.rest*1000;refresh()},
 batch:()=>go('batch'),batchSave:()=>{
 const r=db.run,x=r.values[r.at],count=+get('count'),w=+get('bw'),reps=+get('br'),step=+get('step');
 if(!Number.isInteger(count)||count<1||count>100||!acceptable(w,reps)||step<0.01||step>100)return notify('请核对组次和步进');
 Object.assign(x,{w,reps});if(r.blocks)delete r.blocks[r.at];r.planned[r.at]={...x,count};db.prefs.steps[r.at]=step;back()},
 stop:()=>go('stop'),discard:()=>ask('放弃本次训练？已记入这次训练的组会一并移除。',()=>{db.run=null;tab('home')}),
 finish:()=>{
  const r=db.run;if(!r.sets.length)return notify('还没有记录，请先完成一组');
  r.note=get('reason');r.status=get('ended');r.ended=Date.now();
  if(r.status==='完成'){
   const t=find(db.scheduled,r.source?.schedule);
   if(t)t.done=r.id;
   const c=current();
   if(c&&c.id===r.source?.cycle&&c.mode==='roll'&&c.days[c.pos].id===r.source.day)c.pos=(c.pos+1)%c.days.length
  }
  delete r.values;delete r.until;db.logs.push(r);db.run=null;viewDay=r.day;stack=[];go('report',r.id,false)
 },
 report:id=>go('report',id),editSet:id=>{editRef={run:p==='work',log:args};go('editSet',id)},
 applySet:()=>{const x=find(record().sets,args),w=+get('sw'),reps=+get('sr'),kind=get('type');
 if(!acceptable(w,reps,kind)||!get('sr'))return notify('请核对重量和次数');
 Object.assign(x,{w,reps,kind,note:get('setNote')});back()},
 deleteSet:()=>ask('删除这一组？',()=>{remove(record().sets,args);back()}),
 deleteLog:()=>ask('删除这次训练及全部组次？',()=>{remove(db.logs,args);db.scheduled.filter(x=>x.done===args).forEach(x=>delete x.done);tab('stats')}),
 reuse:()=>{addTemplate(find(db.logs,args));tab('plan')},repeat:()=>launch(find(db.logs,args))
});
