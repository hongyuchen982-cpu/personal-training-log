const $=s=>document.querySelector(s), names=['力量日志','训练现场','日常平衡'], codes=['A','B','C'],labels=['上次表现放在手边','训练摄影与大按钮','饮食与力量并排看'];
const icons={cal:"M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M9 15l2 2 4-4",home:"M3 10 12 3l9 7v10H3z M9 20v-6h6v6",plan:"M5 5h14v16H5z M9 3h6v4H9z M9 12h6 M9 16h4",lib:"M4 4h4v16H4z M11 4v16 M15 5l3-1 4 15-3 1z",stats:"M4 20V12 M12 20V4 M20 20V8",gym:"M2 10v4 M5 6v12 M8 8v8 M8 12h8 M16 8v8 M19 6v12 M22 10v4",meal:"M3 11h18q0 7-7 8h-4q-7-1-7-8z M8 21h8 M8 8c-2-2 2-3 0-5 M14 8c-2-2 2-3 0-5",back:"M15 5l-7 7 7 7",next:"M9 5l7 7-7 7",play:"M6 4l13 8-13 8z",plus:"M4 12h16 M12 4v16",find:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6",up:"M6 15l6-6 6 6",down:"M6 9l6 6 6-6",grip:"M5 8h14 M5 12h14 M5 16h14",remove:"M6 6l12 12 M18 6L6 18",check:"M4 12l5 5 11-11",edit:"M5 15 16 4l4 4L9 19l-5 1z M14 6l4 4",clock:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",scale:"M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M7 8q5-4 10 0l-2 4H9z M12 12l1-3",swap:"M3 8h17l-4-4 M21 16H4l4 4"};
function ic(k){return '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(a,t,c='',extra='')=>'<button type="button" class="'+c+'" data-a="'+a+'" '+extra+'>'+t+'</button>';
const sym=(a,i,label,c='',off=false)=>btn(a,ic(i),c,'aria-label="'+label+'" '+(off?' disabled':''));
const pair=(...items)=>'<div class="pair">'+items.join('')+'</div>';
const line=(a,i,n,m='',end='')=>btn(a,(icons[i]?'<span class="round">'+ic(i)+'</span>':i)+'<div class="grow"><b>'+safe(n)+'</b><small>'+safe(m)+'</small></div>'+end+ic('next'),'line');
const photo=id=>'<img alt="" class="thumb" src="assets/'+id+'.jpg">';
const nav=['今日','计划','资料库','回顾'],tabs=['home','plan','lib','stats'];
const groups=['胸部','背部','肩部','手臂','腿部','臀部','核心','有氧'];
const moves=[['平板杠铃卧推','上斜哑铃卧推','龙门架夹胸','蝴蝶机夹胸','器械推胸','双杠臂屈伸'],['引体向上','杠铃划船','高位下拉','坐姿绳索划船','分动下拉'],['哑铃推肩','哑铃侧平举','绳索面拉','反向蝴蝶机'],['绳索下压','哑铃弯举','杠铃弯举','过顶臂屈伸'],['杠铃深蹲','腿举','腿屈伸','坐姿腿弯举'],['杠铃臀推','臀桥','绳索后踢腿','髋外展'],['悬垂举腿','平板支撑','绳索卷腹','仰卧卷腹'],['爬坡走','骑行','慢跑','快走']].flatMap((a,g)=>a.map(n=>({g,n})));
const prev=[[80,5],[24,8],[12.5,12],[35,10],[45,8],[0,8]];
const unit=i=>i===1?'每手':i===2?'单侧':moves[i].g===7?'分钟':moves[i].n==='平板支撑'?'秒':'';
const historyText=i=>prev[i]?'上次 '+(prev[i][0]?prev[i][0]+' kg':'自重')+' × '+prev[i][1]+(unit(i)?' · '+unit(i):''):groups[moves[i].g]+' · 暂无记录';
const base={name:'胸部训练',ids:[0,1,2,3]};
const days=['腿部','胸部','背部','休息','肩部','臀腿','手臂','休息'];
function barbell(c){
const id='d'+c,colors=c==='A'?['#88baff','#4078ed','#244dbe','#11285d']:['#c6b8ff','#aa8aef','#8464d5','#42249a'];
let disks='';
for(const [x,r,w] of [[37,26,10],[48,34,11],[61,40,13],[118,40,13],[132,34,11],[144,26,10]]){
let a=r*.48;
disks+='<path d="M'+x+' '+(60-r)+'h'+w+'v'+2*r+'h-'+w+'a'+a+' '+r+' 0 0 1 0 -'+2*r+'Z" fill="url(#'+id+')"/><ellipse cx="'+(x+w)+'" cy="60" rx="'+a+'" ry="'+r+'" fill="url(#f'+id+')" stroke="'+colors[0]+'" stroke-width=".85"/><ellipse cx="'+(x+w)+'" cy="60" rx="'+(a*.78)+'" ry="'+r*.78+'" fill="none" stroke="'+colors[3]+'" stroke-opacity=".5" stroke-width="1.4"/>';
if(x===61||x===144)disks+='<path d="M'+(x+w)+' 54h'+(x===61?46:17)+'v12h-'+(x===61?46:17)+'z" fill="url(#s'+id+')"/>';
}
return '<svg class="dumb" aria-hidden="true" viewBox="0 0 200 146"><defs><linearGradient id="'+id+'" x2="0" y2="1">'+colors.map((x,j)=>'<stop offset="'+[0,.21,.56,.94][j]+'" stop-color="'+x+'"/>').join('')+'</linearGradient><linearGradient id="f'+id+'" x1="0" x2="1" y2="1"><stop stop-color="'+colors[1]+'"/><stop offset="1" stop-color="'+colors[2]+'"/></linearGradient><linearGradient id="s'+id+'" x2="0" y2="1"><stop stop-color="#64789b"/><stop offset=".27" stop-color="#fff"/><stop offset=".48" stop-color="#a0b7d8"/><stop offset=".8" stop-color="#597496"/><stop offset="1" stop-color="#cfdef7"/></linearGradient><filter id="sh'+id+'"><feGaussianBlur stdDeviation="6"/></filter></defs><ellipse cx="106" cy="119" rx="59" ry="7" filter="url(#sh'+id+')" opacity=".21" fill="'+colors[2]+'"/><g transform="translate(100 69) rotate(-34) skewY(10) translate(-94 -60)"><rect x="14" y="54" height="12" width="157" fill="url(#s'+id+')"/>'+disks+'<ellipse cx="171" cy="60" rx="3" ry="6" fill="#7283a7" stroke="#adbfda"/></g></svg>';
}
function equip(i){
let p=['M5 33h34 M10 33V17m25 16V17 M5 14h35M8 11v6m4-8v10m21-10v10m4-8v6 M17 33v-7h11v7','M6 36h32M14 35l12-15 9 16M8 29h10l13-18M8 12h12 M9 9v6m10-6v6','M5 37V7h34v30M2 37h9M34 37h8M5 10l13 13-4 4m25-17L26 23l4 4M9 34V22m26 12V22','M9 38h26M15 38V12h14v26M22 18v12M16 28h12M15 12 8 18v8m21-14 7 6v8','M6 35h32M9 35V9h5m21 26V9h-5M14 21h16M22 21v14','M10 37V12h14M5 37h10m16 0V12h8m-13 25h10'][i]||'M4 19v6M9 14v16m5-13v10m0-5h16m0-5v10m5-13v16m5-11v6';
return '<svg class="equip" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="'+p+'"/></svg>'}
const status='<div class="status">06:18<span><svg viewBox="0 0 64 16" height="15" fill="currentColor"><path d="M0 13h3V9H0zm5 0h3V7H5zm5 0h3V5h-3zm5 0h3V2h-3zM22 5q8-7 16 0l-8 9Z"/><rect x="42" y="3" width="19" height="10" rx="2" fill="none" stroke="currentColor"/><rect x="44" y="5" width="14" height="6" rx="1"/><path d="M63 6v4" stroke="currentColor"/></svg></span></div>';
const intro=(c)=>'<div class="row intro"><div class="date-title"><h1>今天</h1><b>12 月 15 日　周二</b></div>'+sym('calendar','cal','打开日历')+'</div><div class="week">'+[...'一二三四五六日'].map((w,i)=>btn('day:'+i,'<small>'+w+'</small>'+(14+i),i===1?'active':i===0?'visited':'')).join('')+'</div>';
function food(c,s,details=false){
const n=s.ate?1184:624, col=c==='C'?['#7757c7','#ef9874','#41a29c']:['#4079ed','#e9a43c','#41aa96'];
const a=(s.ate?[70,145,36]:[40,80,16]).map((v,i)=>'<div class="measure"><div class="row">'+['蛋白质','碳水','脂肪'][i]+' <b>'+v+' g</b></div><div class="bar"><div style="background:'+col[i]+';width:'+v/[150,225,65][i]*100+'%"></div></div></div>').join('');
const sz=c==='C'?126:101;
const dial='<div class="dial"><svg width="'+sz+'" height="'+sz+'" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" stroke="var(--soft)" stroke-width="10" fill="none"/><circle cx="60" cy="60" r="52" fill="none" stroke="var(--brand)" stroke-linecap="round" stroke-width="10" pathLength="100" stroke-dasharray="'+n/2050*100+' 100" transform="rotate(-90 60 60)"/></svg><span><b>'+n.toLocaleString('en-US')+'</b><small>kcal</small></span></div>';
return '<div class="food card"><div class="sect" style="margin:0 0 9px"><h3>今日饮食</h3>'+btn(details?'log':'food',details?(s.ate?'撤销午餐':'记入午餐'):ic('plus')+'记一餐','link')+'</div>'+(c==='B'?'<div class="row"><div><strong>'+n.toLocaleString('en-US')+'</strong> <small style="display:inline">/ 2,050 kcal</small></div><small>已记录 '+(s.ate?2:1)+' 餐</small></div><div class="mac">'+a+'</div>':'<div class="stat">'+dial+'<div class="grow">'+a+'</div></div>')+'</div>';
}
function home(c,s){
const t=s.session||s.plans[0]||base;
const hero='<div class="hero card">'+(c!=='B'?barbell(c):'')+'<div class="kicker">'+(c==='B'?'':ic('gym'))+(s.session?'正在训练':s.plans.length?'最近保存':'八日循环　/　DAY 02')+'</div>'+btn(s.session?'work':'preview',safe(t.name)+ic('next'),'big')+'<div class="meta">'+t.ids.length+' 个动作　·　'+(s.session?'已完成 '+s.logs.length+' 组':s.plans.length?'个人模板':'预计 55 分钟')+'</div>'+((c==='A'&&!s.plans.length&&!s.session)?'<div class="previous">上次卧推 <b>80 kg × 5 次</b><span>12 月 7 日</span></div>':'')+pair(btn(s.session?'work':'begin',ic('play')+(s.session?'继续训练':'开始训练'),'primary'),btn('pick',ic('plus')+'自由组合','light'))+'</div>';
const journal='<div class="card slot">'+line('food',photo(s.ate?'1490645':'1517673'),s.ate?'午餐 · 鸡腿饭':'早餐 · 燕麦与豆奶',s.ate?'12:15　560 kcal':'05:45　624 kcal')+line('stats','scale','晨间体重','06:00　空腹','<b>76.2 kg</b>')+'</div>';
return intro(c)+(c==='C'?food(c,s)+hero:hero+food(c,s))+journal;
}

function options(s){
return moves.map((x,i)=>({x,i})).filter(({x})=>s.search?x.n.includes(s.search):x.g===s.group).map(({x,i})=>{
const rank=s.ids.indexOf(i);
return btn('toggle:'+i,equip(i)+'<div class="grow"><b>'+x.n+'</b><small>'+historyText(i)+'</small></div><div class="mark">'+(rank<0?'＋':rank+1)+'</div>','line '+(rank<0?'':'picked'),'aria-pressed="'+(rank>=0)+'"')
}).join('')||'<div class="empty">示例库里没有这个动作</div>';
}
const auto=s=>{const a=[...new Set(s.ids.map(i=>groups[moves[i].g]))];return a.length>2?'综合训练':a.join(' · ')+'训练'};
const copy=s=>({ids:s.ids.slice(),name:s.name.trim()||auto(s)});
const select=(s,t)=>{s.ids=t.ids.slice();s.name=t.name;s.saved=false;s.group=moves[s.ids[0]]?.g||0;s.search=''};
function focusMove(s,i){s.i=i;let last=s.logs.filter(x=>x.i===i).at(-1);[s.w,s.r]=last?[last.w,last.r]:prev[i]||[0,8];s.kind='工作';s.error=''}
function start(s,t){
if(!s.session){s.logs=[];s.session={name:t.name,ids:t.ids.slice()};focusMove(s,t.ids[0])}
else if(t)s.session.ids=[...new Set(s.session.ids.concat(t.ids))];
s.p='work';
}
function render(el,c,s){
const p=s.p,top=tabs.includes(p),i=s.i;
let body='',foot='',title=({pick:'选择动作',edit:'编排训练',work:'训练中',food:'今日饮食',calendar:'八日循环',report:'训练小结',ath:'运动员资料',plan:'计划',lib:'资料库',stats:'回顾'})[p];
const disabled=s.ids.length?'':'disabled';
if(p==='home')body=home(c,s);
if(p==='pick'){
body='<label class="search">'+ic('find')+'<input type="search" aria-label="搜索动作" placeholder="搜索所有肌群的动作" value="'+safe(s.search)+'"></label><div class="pills wrap">'+groups.map((x,j)=>btn('group:'+j,x,s.group===j?'on':'')).join('')+'</div><div class="sect"><h3>'+groups[s.group]+'动作</h3>'+btn('clear','清空已选','link')+'</div><div class="items '+(c==='C'?'tiles':'')+'">'+options(s)+'</div>';
foot='<div class="row"><b>已选 '+s.ids.length+' 项</b><small>'+safe(s.name||auto(s))+'</small></div>'+pair(btn('edit','排序与保存','light',disabled),btn('direct',ic('play')+(s.session?'追加动作':'直接开练'),'primary',disabled));
}
if(p==='edit'){
body=(c==='B'?'<div class="planpic"><h2>我的训练</h2></div>':'')+'<label class="titleinput">'+ic('edit')+'<input aria-label="训练名称" maxlength="24" placeholder="'+auto(s)+'" value="'+safe(s.name)+'"></label><div class="sect"><h3>动作顺序 · '+s.ids.length+'</h3>'+btn('pick',ic('plus')+'继续添加','link')+'</div><div class="items">'+s.ids.map((k,j)=>'<div class="line arr" data-index="'+j+'">'+sym('grip','grip','拖动','grip')+'<span class="num">'+(j+1)+'</span><div class="grow"><b>'+moves[k].n+'</b><small>'+historyText(k)+'</small></div><div class="tools">'+sym('up:'+j,'up','上移','',!j)+sym('down:'+j,'down','下移','',j===s.ids.length-1)+sym('del:'+j,'remove','移除')+'</div></div>').join('')+'</div><div class="label">拖动左侧手柄，或用箭头调整顺序</div>';
foot=(s.saved?'<div class="hint">模板已保存到「计划」</div>':'')+pair(btn('save',s.saved?'已保存':'保存模板','light',s.saved?'disabled':disabled),btn('direct',s.session?'追加到训练':'开始训练','primary',disabled));
}
if(p==='work'){
const time=unit(i)==='分钟'||unit(i)==='秒';
const step=(id,label,v,d)=>'<label><small>'+label+'</small><input type="number" step="any" min="0" aria-label="'+label+'" name="'+id+'" inputmode="decimal" value="'+v+'">'+pair(btn('minus:'+id,'− '+d),btn('more:'+id,'＋ '+d))+'</label>';
const rows=s.logs.map((x,j)=>x.i!==i?'':'<div class="set"><small>'+x.kind+'</small><b>'+(time?'—':x.w||'自重')+'</b><b>'+x.r+'</b>'+sym('undo:'+j,'remove','撤销该组')+'</div>').join('');
body='<div class="pills">'+s.session.ids.map((x,j)=>btn('move:'+x,(j+1)+' '+moves[x].n,x===i?'on':'')).join('')+btn('add','＋ 添加')+'</div><div class="worktitle"><h2>'+moves[i].n+'</h2><p class="label">'+historyText(i)+'</p></div><div class="panel"><div class="set"><small>组别</small><small>重量 kg</small><small>'+(time?unit(i):'次数')+'</small><small>撤销</small></div>'+ (rows||'<div class="empty">尚未记录</div>')+'</div><div class="sect"><h3>第 '+(1+s.logs.filter(x=>x.i===i).length)+' 组</h3><select aria-label="组别">'+['热身','工作','顶组','回退','失败'].map(x=>'<option '+(x===s.kind?'selected':'')+'>'+x+'</option>').join('')+'</select></div>'+pair(time?'':step('w',(unit(i)||'重量')+' kg',s.w,2.5),step('r',time?unit(i):'次数',s.r,1)).replace('class="pair"','class="pair step"')+'<div role="status" class="hint">'+s.error+'</div><div class="row inner"><span data-timer></span>'+btn('rest',s.until?'跳过休息':'开始休息')+'</div>';
foot='<div class="row"><small>本次已记 '+s.logs.length+' 组</small>'+btn('finish','结束训练','link')+'</div>'+btn('set',ic('check')+'完成一组','primary wide');
}
if(p==='food')body=food(c,s,true)+'<div class="sect"><h3>早餐</h3><small>已记录　05:45</small></div><img class="bodyphoto" alt="早餐示例" src="assets/1517673.jpg"><div class="panel">'+['燕麦 60 g','无糖豆奶 250 mL','鸡蛋 2 个'].map(x=>'<div class="line">'+x+'</div>').join('')+'</div><div class="sect"><h3>工作午餐</h3><small>'+(s.ate?'已记录':'常吃组合')+'</small></div>'+line('log',photo('1490645'),'鸡腿饭','560 kcal',s.ate?'撤销':'记入');
if(p==='plan')body='<div class="card slot">'+line('calendar','cal','八日循环','第 2 天 · 胸部')+line('new','plus','新建自由组合')+'</div><div class="sect"><h3>我的模板</h3></div><div class="items">'+[...s.plans,base].map((t,j)=>line('template:'+j,'gym',t.name,t.ids.length+' 个动作')).join('')+'</div>';
if(p==='lib')body='<div class="items">'+line('new','gym','动作库','8 个训练分类')+line('ath','lib','运动员','训练与饮食计划')+line('food','meal','常吃组合','我的餐食')+'</div>';
if(p==='ath')body='<div class="label">示例目录 · 公开资料待核实</div>'+['Chris Bumstead','罗尼·库尔曼','阿诺德·施瓦辛格','杰伊·卡特','多里安·耶茨'].map(n=>'<div class="line">'+n+'</div>').join('');
if(p==='calendar')body='<div class="items">'+days.map((x,j)=>'<div class="line"><span class="round">'+(j+1)+'</span><b class="grow">'+x+'</b><small>12 月 '+(14+j)+' 日</small>'+(s.day===j?ic('check'):'')+'</div>').join('')+'</div>'+btn('plan','查看计划','wide light');
if(p==='stats'||p==='report')body='<div class="card"><small>本次训练</small><h1>'+s.logs.length+' 组</h1>'+s.logs.map(x=>'<div class="row line"><span class="grow">'+moves[x.i].n+'</span><small>'+x.kind+'</small><b>'+(['秒','分钟'].includes(unit(x.i))?x.r+' '+unit(x.i):(x.w?x.w+' kg':'自重')+' × '+x.r)+'</b></div>').join('')+'</div><div class="items">'+line('food','meal','饮食明细',(s.ate?'1184':'624')+' kcal')+line('calendar','cal','训练日程','本轮第 2 天')+'</div><div class="label">晨间体重　76.2 kg</div>';
const bar=top?'<div class="nav">'+nav.map((n,j)=>btn(tabs[j],ic(tabs[j])+n,p===tabs[j]?'on':'')).join('')+'</div>':'';
el.innerHTML=status+(p==='home'?'':'<div class="top">'+(top?'':sym('back','back','返回'))+'<h2>'+title+'</h2>'+(p==='work'?btn('home','收起','link'):sym('home','home','回到今日'))+'</div>')+'<div class="area '+(p==='home'?'home':'')+'">'+body+'</div>'+(foot?'<div class="foot">'+foot+'</div>':'')+(s.session&&p!=='work'?btn('work',ic('gym')+'继续训练 · '+moves[s.i].n,'resume'):'')+bar+'<div class="handle"></div>';
if(p==='work'){const cur=el.querySelector('.pills .on');cur.parentElement.scrollLeft=cur.offsetLeft-30;tick(el,s)}
}
function tick(el,s){const e=el.querySelector('[data-timer]');if(!e)return;let r=Math.ceil((s.until-Date.now())/1000);e.textContent=s.until?(r>0?'组间休息　'+Math.floor(r/60)+':'+String(r%60).padStart(2,'0'):'休息结束'):'组间休息　1:30'}


const sims=codes.map((c,v)=>{
const wrap=document.createElement('section');wrap.className='stage';
wrap.innerHTML='<div><b>'+c+'　'+names[v]+'</b><span>'+labels[v]+'</span></div><div class="phone '+c+'"></div>';
$('main').append(wrap);
const el=wrap.lastChild;
const s={p:'home',ids:[],name:'',plans:[],group:0,search:'',saved:false,session:null,logs:[],until:0,day:1,ate:false};
const paint=()=>render(el,c,s);
function preview(p){
if(p==='pick'||p==='edit')select(s,{ids:[0,1,2,3],name:''});
if(p==='work'&&!s.session){start(s,base);s.logs=[{kind:'热身',i:0,w:40,r:8},{kind:'工作',i:0,w:80,r:5}];s.until=0}
s.p=p;paint()
}
function reorder(a,b){if(b<0||b>=s.ids.length||a===b)return;s.ids.splice(b,0,s.ids.splice(a,1)[0]);s.saved=false;paint()}
let drag;
el.onpointerdown=e=>{let b=e.target.closest('.grip');if(!b)return;let r=b.closest('.arr');drag={a:+r.dataset.index,b:+r.dataset.index};r.classList.add('drag');b.setPointerCapture(e.pointerId)};
el.onpointermove=e=>{if(!drag)return;const tr=document.elementFromPoint(e.clientX,e.clientY)?.closest('.arr');if(!tr||!el.contains(tr))return;el.querySelector('.target')?.classList.remove('target');tr.classList.add('target');drag.b=+tr.dataset.index};
el.onpointerup=el.onpointercancel=e=>{if(!drag)return;const {a,b}=drag;drag=null;el.querySelectorAll('.target,.drag').forEach(t=>t.classList.remove('target','drag'));if(e.type==='pointerup')reorder(a,b)};
el.oninput=e=>{
const x=e.target;
if(x.type==='search'){s.search=x.value.trim();el.querySelector('.items').innerHTML=options(s);el.querySelector('.sect h3').textContent=s.search?'搜索结果':groups[s.group]+'动作'}
else if(x.tagName==='SELECT')s.kind=x.value;
else if(x.type==='number')s[x.name]=x.valueAsNumber;
else{s.name=x.value;s.saved=false;const b=el.querySelector('[data-a=save]');b.disabled=!s.ids.length;b.textContent='保存模板';el.querySelector('.hint')?.remove()}
};
el.onclick=e=>{
const b=e.target.closest('[data-a]');if(!b)return;
const [a,t]=b.dataset.a.split(':'),k=+t,old=s.p,st=el.querySelector('.area').scrollTop;
switch(a){
case 'grip':return;
case 'back':s.p=old==='edit'?'pick':'home';break;
case 'day':s.day=k;s.p='calendar';break;
case 'calendar':s.day=1;s.p='calendar';break;
case 'preview':case 'template':select(s,a==='preview'?s.plans[0]||base:s.plans[k]||base);s.p='edit';break;
case 'new':case 'add':select(s,{name:'',ids:[]});s.p='pick';break;
case 'toggle':s.ids=s.ids.includes(k)?s.ids.filter(x=>x!==k):s.ids.concat(k);s.saved=false;break;
case 'clear':s.ids=[];s.name='';s.saved=false;break;
case 'group':s.group=k;s.search='';break;
case 'up':case 'down':reorder(k,k+(a==='up'?-1:1));return;
case 'del':s.ids.splice(k,1);s.saved=false;break;
case 'save':s.plans.unshift(copy(s));s.saved=true;break;
case 'begin':case 'direct':start(s,a==='begin'?s.plans[0]||base:copy(s));break;
case 'move':focusMove(s,k);break;
case 'minus':case 'more':s[t]=Math.max(t==='w'?0:1,(s[t]||0)+(a==='more'?1:-1)*(t==='w'?2.5:1));break;
case 'set':
if(!Number.isFinite(s.w)||s.w<0||!Number.isInteger(s.r)||s.r<1){s.error='请核对重量和次数';break}
s.error='';s.logs.push({i:s.i,kind:s.kind,w:s.w,r:s.r});s.until=Date.now()+90000;break;
case 'undo':s.logs.splice(k,1);s.until=0;break;
case 'rest':s.until=s.until?0:Date.now()+90000;break;
case 'finish':s.session=null;s.until=0;s.p='report';break;
case 'log':s.ate=!s.ate;break;
default:s.p=a;
}
paint();if(s.p===old&&a!=='group')el.querySelector('.area').scrollTop=st;
};
paint();setInterval(()=>tick(el,s),500);return {wrap,preview}
});
const pages=['home','pick','edit','work','food'];
function bar(id,values,selected,cb){
const root=$(id);
function draw(){root.innerHTML=values.map((t,j)=>btn(String(j),t,selected===j?'sel':'')).join('')}
root.onclick=e=>{const b=e.target.closest('button');if(!b)return;selected=+b.dataset.a;cb(selected);draw()};draw();cb(selected)
}
bar('#variants',['三版对照','A 力量','B 现场','C 日常'],innerWidth<700?1:0,j=>sims.forEach((s,i)=>s.wrap.hidden=j>0&&i!==j-1));
bar('#routes',['今日总览','选动作','排序与保存','逐组训练','记饮食'],0,j=>sims.forEach(s=>s.preview(pages[j])));


