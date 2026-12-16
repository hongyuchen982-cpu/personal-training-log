'use strict';
let jumpY=0;
function refresh(){const t=$('.area')?.scrollTop||0;render();$('.area').scrollTop=t}
function render(){
 title='';foot='';
 if(!screens[p]){p='home';stack=[]}
 app.className='phone '+db.theme;
 const top=tabs.includes(p);
 if(top||['calendar','meals','mealNew','athletes','catalog'].includes(p))alignDrafts();
 const html=screens[p]();
 const navBar=top?'<div class="nav">'+nav.map((n,j)=>btn(tabs[j],ic(tabs[j])+n,p===tabs[j]?'on':'')).join('')+'</div>':'';
 let bar=p==='home'?'':`<div class="top">${top?'':sym('back','back','返回')}<h2>${safe(title)}</h2>${p==='work'?link('home','收起'):p==='stats'?sym('settings','plan','设置'):sym('home','home','回到今日')}</div>`;
 app.innerHTML=bar+'<div class="area '+(p==='home'?'home':'')+'">'+html+'</div>'+(foot?'<div class="foot">'+foot+'</div>':'')+(runHere()&&!['work','stop','confirm','home','editSet','batch'].includes(p)?btn('work',ic('gym')+'继续训练 · '+safe(moves[db.run.at].n),'resume'):'')+navBar;
 if(p==='work'){let cur=$('.moves .on');cur.parentElement.scrollLeft=cur.offsetLeft-25;displayTimer()}
}
function openSource(url){
 if(!url.startsWith('https://'))return;
 if(native)native.external(url);else window.open(url,'_blank','noopener,noreferrer')
}
screens.detail=()=>{
 const i=+args;title=moves[i].n;
 const recent=db.logs.filter(t=>t.sets.some(s=>s.i===i)).sort(earlier).reverse();
 foot=pair(light('addOne:'+i,runHere()?'加入训练':'加入组合'),green('one:'+i,viewDay>date()?'排入这天':'开始训练'));
 return card(row(equip(i),link('favorite:'+i,fav(i)?'★ 已收藏':'☆ 收藏动作')),note(groups[moves[i].g]+' · '+(moves[i].note||weightUnit(i))))+
 (typeof teaching==='function'?teaching(i):'')+
 sect('历史表现')+card(recent.map(t=>line('report:'+t.id,'stats',t.day,t.sets.filter(s=>s.i===i).map(spec).join('，'))).join('')||note('尚无实绩'))
};
Object.assign(commands,{
 back,home:()=>tab('home'),plan:()=>tab('plan'),lib:()=>tab('lib'),stats:()=>tab('stats'),work:()=>{if(db.run){viewDay=db.run.day;tab('work')}},
 detail:k=>go('detail',k),one:k=>launch(entry(moves[k].n,[+k])),
 addOne:k=>{if(runHere())return launch(entry(moves[k].n,[+k]));
 if(!db.draft)db.draft=entry('');if(!db.draft.ids.includes(+k))db.draft.ids.push(+k);
 go('arrange')},
 export:()=>{if(native){persist();native.exportFile()}else{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='Daybook-'+date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }},
 import:()=>{if(native)native.importFile();else notify('完整备份与恢复请在安卓包中使用')}
});
function dispatch(a,k){
 if(!commands[a])return notify('未找到操作');
if(!lastSave&&a==='export'&&native){native.exportFile();return}
 const before=lastSave,previous=p;
 try{commands[a](k);if(!persist())tab('home');
 else if(native&&['rmPhoto','recordMeal','yes','asMenu'].includes(a)&&previous!=='work')native.prunePhotos()}
 catch(e){console.error(e);if(before)setDB(JSON.parse(before));tab('home');notify('操作未完成，请重试')}
}
app.addEventListener('click',e=>{
 if(e.target.matches('input[type="number"]')){e.target.select();return}
 const b=e.target.closest('button[data-a]');window.getSelection()?.removeAllRanges();if(!b||b.disabled)return;
 const [a,k]=b.dataset.a.split(':');if(a!=='grip')dispatch(a,k)
});
app.addEventListener('focusin',e=>{if(e.target.matches('input[type="number"]'))e.target.select()});
function field(el){
 const k=el.name,v=el.value;
 if(!k)return;
 if(k==='jump'){if(v&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&v>'1900-01-01'&&v<'2200-01-01'){viewDay=v;if(p==='arrange'&&db.draft)db.draft.forDay=v;render()}return}
 if(k==='search'){search=v.trim();$('.items').innerHTML=listMoves(p==='catalog');return}
 if(k==='dayUnit'){dayUnit=v;render();return}
 if(k==='blockUnit'){blockUnit=v;render();return}
 if(k==='portion'&&p==='ingredient'&&v!==ingredient.unit){
  for(const name of ['grams','count','pack'])$('[name="'+name+'"]').value='';
  if(get('basis')==='份量'&&ingredient.macros.some(x=>x!=null)){for(let j=0;j<4;j++)$('[name="m'+j+'"]').value='';notify('已切换单位，请重新填每份营养或换算')}
 }
 if(k==='equipment'){equipment=v;refresh();return}
 if(p==='work'){
 let r=db.run,x=r.values[r.at];
 if(k==='unit'){db.units[r.at]=v;setMove(r.at,v);refresh()}
 else if(k==='kind')x.kind=v;
 else if(k==='reps'||k==='w')x[k]=v===''||Number(v)<0?'':Number(v);
 }else if(p==='arrange'&&k==='planName')db.draft.name=v;
 else if(k==='cycleName')db.cycleDraft.name=v;
 else if(k==='cycleMode'){db.cycleDraft.mode=v;refresh()}
 else if(p==='mealEdit')db.mealDraft[({mealName:'name',mealTime:'time',mealNote:'note',mealDate:'day'})[k]]=v;
 else return;
 persist()
}
app.addEventListener('input',e=>{if(!['date','time','select-one','file'].includes(e.target.type))field(e.target)});
app.addEventListener('change',e=>{
 const el=e.target;
 if(['date','time','select-one'].includes(el.type))field(el);
 if(el.id==='photoPick'&&el.files[0]){
  const r=new FileReader();r.onload=()=>window.onPicture(r.result);r.readAsDataURL(el.files[0])
 }
});
window.daybookBack=()=>{if(!db||p==='home')return false;if(p==='work'||tabs.includes(p))tab('home');else back();persist();return true};
window.daybookNotice=msg=>notify(msg);
window.addEventListener('error',e=>{console.error(e.message);notify('页面发生异常，请重新打开')});
setInterval(()=>{
 if(!db)return;displayTimer();
 if(date()!==focusDay){let d=date();weekly(current());if(p==='home'&&viewDay===focusDay){viewDay=d;render()}focusDay=d;persist()}
},1000);
function boot(){
 try{
  setDB(hydrate());weekly(current());if(db.run){p='work';viewDay=db.run.day}render();persist()
 }catch(e){console.error(e);app.innerHTML=empty('无法读取记录。请保留应用数据，不要卸载。')+btn('export','导出原始备份','light wide')}
}
boot()

function checkBackup(d){
 const must=value=>{if(!value)throw Error('数据格式错误')};
 const text=x=>typeof x==='string';
 const key=x=>text(x)&&/^[a-z0-9-]{1,60}$/.test(x);
 const validDay=x=>text(x)&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&date(new Date(x+'T12:00:00'))===x;
 const finite=x=>Number.isFinite(x)&&x>=0;
 const opt=x=>x==null||finite(x);
 const array=(xs,check)=>{must(Array.isArray(xs));xs.forEach(check)};
 const item=x=>must(key(x.id)&&text(x.name));
 const time=x=>must(validDay(x.day)&&/^\d\d:\d\d$/.test(x.time));
 const noMarkup=x=>{if(x&&typeof x==='object'){for(const k of Object.keys(x)){must(!['constructor','prototype','__proto__'].includes(k));noMarkup(x[k])}}};
 noMarkup(d);
 must(d.version===1&&['A','B','C'].includes(d.theme));
 array(d.custom,m=>must(text(m.n)&&units.includes(m.unit)&&Number.isInteger(m.g)&&groups[m.g]));
 const move=i=>Number.isInteger(i)&&i>=0&&i<builtIn+d.custom.length;
 const validateIds=t=>{item(t);if(t.split!=null)must(Number.isInteger(t.split)&&athletes[t.split]);if(t.origin)must(!!sourceFor(t.origin));if(t.blocks)Object.values(t.blocks).forEach(bs=>array(bs,b=>must(units.includes(b.unit)&&finite(b.w)&&finite(b.reps)&&finite(b.count)&&kinds.includes(b.kind))));array(t.ids,i=>must(move(i)));must(new Set(t.ids).size===t.ids.length)};
 const validateCycle=c=>{must(text(c.name)&&['roll','week'].includes(c.mode));array(c.days,validateIds)};
 if(d.favorites)array(d.favorites,i=>must(move(i)));
 array(d.templates,t=>{validateIds(t);must(t.ids.length)});array(d.scheduled,t=>{validateIds(t);must(validDay(t.day))});
 array(d.cycles,c=>{item(c);validateCycle(c);must(Number.isInteger(c.pos)&&c.days[c.pos]&&(c.mode!=='week'||c.days.length===7))});
 if(d.draft)validateIds(d.draft);Object.values(d.drafts||{}).forEach(validateIds);
 if(d.cycleDraft)validateCycle(d.cycleDraft);
 const validateSet=x=>must(units.includes(x.unit)&&finite(x.w)&&finite(x.reps)&&kinds.includes(x.kind));
 function validateSession(t){
  validateIds(t);time(t);
  array(t.sets,x=>{validateSet(x);must(move(x.i)&&key(x.id))});
  Object.values(t.planned).forEach(x=>{validateSet(x);must(finite(x.count))})
 }
 array(d.logs,validateSession);
 if(d.run){
  const t=d.run;validateSession(t);must(t.ids.includes(t.at)&&t.values[t.at]&&finite(t.until));
  Object.values(t.values).forEach(x=>validateSet({...x,w:Number(x.w),reps:Number(x.reps)}))
 }
 function checkFood(x){
  item(x);must(portions.includes(x.unit)&&finite(x.amount)&&x.macros.length===4&&opt(x.portion)&&opt(x.count)&&opt(x.pack));
  array(x.macros,z=>must(opt(z)))
 }
 const meal=m=>{item(m);must(m.photo==null||/^[a-f0-9-]{36}$/.test(m.photo));array(m.items,checkFood)};
 array(d.foods,checkFood);array(d.mealTemplates,meal);
 array(d.menu,t=>{meal(t);must(validDay(t.day))});array(d.meals,t=>{meal(t);time(t)});
 if(d.mealDraft)meal(d.mealDraft);Object.values(d.mealDrafts||{}).forEach(meal);
 array(d.weights,t=>{time(t);must(key(t.id)&&finite(t.kg))});array(d.rests,t=>must(validDay(t)));
 must(d.notes&&finite(d.prefs.rest)&&d.prefs.limits.length===4);
 array(d.prefs.limits,x=>must(opt(x)));
 Object.values(d.units).forEach(u=>must(units.includes(u)));
 Object.values(d.prefs.steps).forEach(n=>must(finite(n)))
}
window.reviewBackup=()=>{
 try{
  const x=JSON.parse(native.preview());checkBackup(x);
  const msg='备份含 '+x.logs.length+' 次已结束训练、'+(x.run?'1 次进行中的训练、':'')+x.meals.length+' 餐和 '+x.weights.length+' 条称重。恢复将整体替换当前记录，建议先另存本机备份。确认继续？';
  if(!confirm(msg)){native.cancelRestore();return}
  if(!native.restore())return alert('未能恢复。请检查设备空间，重新选择备份后再试。');
  lastSave=JSON.stringify(x);setDB(x);viewDay=db.run?.day||date();stack=[];pending=null;tab(db.run?'work':'home');persist();native.prunePhotos();notify('已从备份恢复')
 }catch(e){native.cancelRestore();alert('备份格式不匹配。本机记录没有改变。')}
};
