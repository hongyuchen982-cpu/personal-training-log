'use strict';
const app=document.getElementById('app'), $=q=>app.querySelector(q);
const native=window.Daybook;
const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
const dup=x=>JSON.parse(JSON.stringify(x));
const pad=n=>String(n).padStart(2,'0');
function date(d=new Date()){return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')}
function offset(d,n){let t=new Date(d+'T12:00:00');t.setDate(t.getDate()+n);return date(t)}
const clock=()=>pad(new Date().getHours())+':'+pad(new Date().getMinutes());
const display=d=>+d.slice(5,7)+'月'+ +d.slice(8)+'日';
const chineseDay=d=>'周'+'日一二三四五六'[new Date(d+'T12:00:00').getDay()];
const earlier=(a,b)=>a.day.localeCompare(b.day)||String(a.time).localeCompare(String(b.time))||(a.started||0)-(b.started||0);
const here=(arr,d=viewDay)=>arr.filter(t=>t.day===d);
const find=(arr,id)=>arr.find(x=>x.id===id);
const remove=(arr,id)=>{let k=arr.findIndex(x=>x.id===id);if(k>=0)arr.splice(k,1)};
const sum=arr=>arr.reduce((a,b)=>a+b,0);
const fmt=n=>+Number(n).toFixed(2);
const empty=text=>'<div class="empty">'+safe(text)+'</div>';
const note=text=>'<div class="note">'+safe(text)+'</div>';
const info=text=>'<div class="info">'+safe(text)+'</div>';
const sect=(n,b='')=>'<div class="sect"><h3>'+safe(n)+'</h3>'+b+'</div>';
const pill=t=>'<span class="pill">'+safe(t)+'</span>';
const link=(a,n)=>btn(a,n,'link');
const green=(a,n,off=false)=>btn(a,n,'primary wide',off?'disabled':'');
const light=(a,n,off=false)=>btn(a,n,'light wide',off?'disabled':'');
const row=(...parts)=>'<div class="row">'+parts.join('')+'</div>';
const input=(key,n,value='',type='text',more='')=>`<label class="field">${safe(n)}<input name="${key}" type="${type}" value="${safe(value??'')}" ${type==='number'?'inputmode="decimal" step="any"':''} ${more}></label>`;
const num=(k,n,v='',extra='')=>input(k,n,v,'number',extra);
const opts=(list,v)=>list.map((x,j)=>{const [key,label]=Array.isArray(x)?x:[x,x];return `<option value="${safe(key)}" ${String(key)===String(v)?'selected':''}>${safe(label)}</option>`}).join('');
const sel=(k,n,list,v)=>`<label class="field">${safe(n)}<select name="${k}">${opts(list,v)}</select></label>`;
const form=(...parts)=>'<div class="form">'+parts.join('')+'</div>';
const card=(...parts)=>'<div class="panel">'+parts.join('')+'</div>';
const get=k=>$('[name="'+k+'"]')?.value.trim()??'';
const atPage=()=>Object.fromEntries(Array.from(app.querySelectorAll('[name]'),el=>[el.name,el.value.trim()]));
let toastTimer;
function notify(msg){const t=document.getElementById('toast');t.hidden=false;t.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2700)}
const units=['总重 kg','每手 kg','单侧 kg','档位','自重','辅助 kg','负重 kg','秒','分钟','英尺'];
function defaults(i){
const m=moves[i];return m.unit||(m.g===7?'分钟':m.n==='平板支撑'?'秒':/引体|俯卧|悬垂|臂屈伸|卷腹|臀桥/.test(m.n)?'自重':/哑铃/.test(m.n)?'每手 kg':/龙门架|分动/.test(m.n)?'单侧 kg':'总重 kg')
}
const timed=u=>['秒','分钟','英尺'].includes(u);
const noWeight=u=>timed(u)||u==='自重';
function spec(x){return timed(x.unit)?x.reps+' '+x.unit:(x.unit==='自重'?'自重':x.w+' '+x.unit.replace('总重 ',''))+' × '+x.reps}
const blank=()=>({version:1,theme:'A',custom:[],templates:[],cycles:[],activeCycle:null,scheduled:[],logs:[],run:null,rests:[],mealTemplates:[],menu:[],meals:[],weights:[],notes:{},foods:[],prefs:{rest:90,steps:{},limits:[null,null,null,null]},units:{},draft:null,mealDraft:null,cycleDraft:null});
const builtIn=moves.length;
function hydrate(){
const raw=native?native.load():localStorage.getItem('daybook1');
if(!raw)return blank();
const value=JSON.parse(raw);
if(value.version!==1)throw Error('数据版本不匹配');
return value
}
let db,viewDay=date(),p='home',args='',stack=[],foot='',title='',notice='',focusDay=date(),lastSave;
function setDB(v){db=v;installCatalog(db);db.drafts??={};db.mealDrafts??={};db.restBatches??={};if(db.run)db.run.blocks??={};moves.splice(builtIn,moves.length,...db.custom)}
function persist(){
const next=JSON.stringify(db);
if(next===lastSave)return true;
try{if(native){if(!native.save(next))throw Error('write')}else localStorage.setItem('daybook1',next);
lastSave=next;return true
}catch(e){if(lastSave)setDB(JSON.parse(lastSave));alert('未能保存，已退回上次记录。请检查设备空间，导出备份后重试。');return false}
}
function go(next,id='',push=true){
if(push)stack.push([p,args,$('.area')?.scrollTop||0]);
p=next;args=id;render()
}
function tab(k){stack=[];go(k,'',false)}
function back(){
if(stack.length){let t=stack.pop();p=t[0];args=t[1];render();$('.area').scrollTop=t[2]}
else tab('home')
}
const screens={},commands={};
let pending=null;
function ask(message,action){pending=action;notice=message;go('confirm')}
screens.confirm=()=>{title='确认操作';return card(form('<b>'+safe(notice)+'</b>',pair(light('back','取消'),green('yes','确认'))))};
commands.yes=()=>{const fn=pending;pending=null;const t=stack.pop();p=t[0];args=t[1];fn()};
const current=()=>find(db.cycles,db.activeCycle);
const limits=['热量 kcal','蛋白质 g','碳水 g','脂肪 g'];
const dateInput=(d=viewDay)=>`<input class="date" type="date" aria-label="查看日期" name="jump" value="${d}">`;
const inCycle=()=>{let c=current();return c&&!c.paused?c.days[c.pos]:null};
const resting=(d=viewDay)=>db.rests.includes(d);
const naming=ids=>{const parts=[...new Set(ids.map(i=>groups[moves[i].g]))];return parts.length>2?'综合训练':parts.length?parts.join(' · ')+'训练':'自由训练'};
const currentDayPlan=()=>here(db.scheduled).find(x=>!x.done);
const runHere=()=>db.run?.day===viewDay?db.run:null;
function alignDrafts(){
 if(db.draft)db.draft.forDay??=viewDay;
 if(db.draft&&db.draft.forDay!==viewDay){db.drafts[db.draft.forDay]=db.draft;db.draft=null}
 if(!db.draft&&db.drafts[viewDay]){db.draft=db.drafts[viewDay];delete db.drafts[viewDay]}
 if(db.mealDraft?.day&&db.mealDraft.day!==viewDay){db.mealDrafts[db.mealDraft.day]=db.mealDraft;db.mealDraft=null}
 if(!db.mealDraft&&db.mealDrafts[viewDay]){db.mealDraft=db.mealDrafts[viewDay];delete db.mealDrafts[viewDay]}
}
function nextPlan(){
if(resting())return null;
let plan=currentDayPlan();if(plan)return plan;
 if(viewDay===date()&&inCycle()&&!db.logs.some(t=>t.day===viewDay&&t.status==='完成'&&t.source?.cycle===current().id))return inCycle();
return null
}
const entry=(name,ids=[])=>({id:uid(),name,ids:ids.slice()});
const weekdays=['周一','周二','周三','周四','周五','周六','周日'];
function historyFor(i,u,day=viewDay){
let matches=db.logs.filter(x=>x.day<=day&&x.sets.some(s=>s.i===i&&s.unit===u));
const h=matches.sort(earlier).pop();
return h?{day:h.day,sets:h.sets.filter(s=>s.i===i&&s.unit===u)}:null
}
function lastOf(h){return h?.sets.slice().reverse().find(s=>!['失败','热身'].includes(s.kind))||h?.sets[h.sets.length-1]}
const weightUnit=i=>db.units[i]||defaults(i);
function hint(i){const h=historyFor(i,weightUnit(i));return h?'上次 '+spec(lastOf(h)):groups[moves[i].g]+' · '+weightUnit(i)}
