'use strict';
// A numeric key references catalog.js. Base movements have a b prefix.
// Keep ranges intact. Nulls mean the report did not supply the value.
const sourceSessions=[
 {key:'cb19',a:0,name:'胸部 · 非赛季',edition:'2019.07 · 视频配表',publisher:'Muscle & Strength',url:'https://www.muscleandstrength.com/videos/chris-bumstead-chest-workout',video:'https://www.youtube.com/watch?v=epxIVzIkn2w',section:'Chris Bumstead’s Chest Workout · 表格与脚注',scope:'本人出镜的非赛季胸训。原表合计 17 组，卧推另有 2 组热身。最后两项为超级组。',rows:[[1200,3,'12–15','每组将滑轮降低一档'],['b0',4,'8–10','另热身 2 × 10 · 5 慢 + 5 快'],['b1',4,8],['b3',3,12,'超级组 A1'],[423,3,10,'超级组 A2 · Hammer Strength']]},
 {key:'cb25',a:0,name:'肩臂 · A / B / C 组合',edition:'2025.08 · 退役后',publisher:'Men’s Health',url:'https://www.menshealth.com/uk/workouts/a65827846/chris-bumstead-arms-shoulders/',section:'The Workout · A1 至 C2',scope:'报道根据本人视频列出的训练表。编号是原表的分组。',rows:[
 [343,3,8,'A1'],[1060,3,8,'A2'],[660,3,12,'B1'],[1041,3,30,'B2'],[1042,3,'4–8','B3'],[1043,3,20,'C1'],[1120,3,30,'C2','秒']]},
 {key:'cb24',a:0,name:'胸、三头与腹部',edition:'2024.07 · 备赛记录',publisher:'BarBend',url:'https://barbend.com/news/chris-bumstead-olympia-life-balance/',video:'https://www.youtube.com/watch?v=NjzRfBwEDLc',section:'Machine Decline Chest Press 至 Ab Finisher',scope:'7 月 27 日训练视频的文字整理。上斜按文中方法列示，宽握下压只报道其中一组。',rows:[
 [423,4,null,'末组减重 · 原文未细分机型'],[1004,3,10,'方法目标 · 末次停顿 20 秒'],[1005,3,null,'递减组'],[1006,null,null],[1061,null,null,'报道一组 10 次'],[127,null,null],[201,null,null],[1121,null,null]]},
 ...['A','B'].map((letter,i)=>({key:'ron'+letter,a:1,name:i?'胸 B · 哑铃':'胸 A · 杠铃',edition:'生涯回顾 · 年份未列',publisher:'Muscle & Fitness',url:'https://www.muscleandfitness.com/routine/workouts/workout-routines/ronnie-colemans-routines-champions-chest/',section:'Ronnie Coleman’s Chest Routine · Workout '+letter,scope:'媒体刊载的每周两次胸训之一。仅涵盖胸部，没有额外添加三头训练。',rows:i?[[223,4,'10–12'],['b1',4,'10–12'],[199,5,'10–12'],[344,3,'10–12']]:[['b0',5,'8–12'],[53,3,'8–12'],[196,3,'8–12'],[1201,3,'10–12','器械未注明']]})),
 ...['厚度','宽度'].map((w,j)=>({key:'ronBack'+j,a:1,name:'背部 · '+w,edition:'生涯回顾 · 背部专项',publisher:'Muscle & Fitness',url:'https://www.muscleandfitness.com/flexonline/training/legendary-backs-ronnie-coleman/',section:j?'Width Workout':'Thickness Workout',scope:'原文说明两张背训表每周各一次。没有把二头训练并进表格。',rows:j?[['b7',5,'10–12'],['b9',4,'10–12'],[1023,3,'10–12','原表为杠杆器械下拉'],[848,3,'10–12']]:[[47,4,'6–12'],['b7',3,'10–12'],[825,3,'10–12'],[490,3,'10–12']]})),
 {key:'ronLeg',a:1,name:'腿部 · 深蹲与腿举',edition:'专题配表 · 腿部',publisher:'Muscle & Fitness',url:'https://www.muscleandfitness.com/flexonline/training/everythings-bigger-texas/',section:'Ronnie Coleman’s Leg Routine',scope:'保留表中由高至低的次数写法。行走弓步按距离计，100 英尺约 30.48 米。',rows:[['b19',5,10],['b20',4,'12–10'],[1202,2,100,'每组约 30.48 米','英尺'],['b21',3,20],[777,4,'15–10','单腿'],[455,4,'15–8']]},
 ...[['胸与背',['b0',53,78,161,'b7',47],'b30'],['肩与手臂',[169,'b12',851,781,'b17',639,172,786,537,536],595],['腿与下背',['b19',1089,1088,799,305,761],'b30']].map(([name,ids,core],i)=>({key:'arn'+i,a:2,name,edition:'经典分化 · 方案一',publisher:'Muscle & Strength',url:athletes[2].sources[0],section:'Workout Variation #1 · 第 '+(i+1)+' / '+(i+4)+' 天',scope:'编辑整理的训练方案。保留组数范围，次数为目标值。没有逐日实绩记录。',rows:[...ids.map(id=>[id,'3–4',10]),[core,5,25]]})),
 ...[1,2].map(j=>({key:'jay'+j,a:3,name:'胸部 · 方案 '+j,edition:'2017 访谈配表',publisher:'Muscle & Fitness',url:athletes[3].sources[1],section:'Cutler’s Chest Workouts · Workout '+j,scope:'访谈所附两套胸训之一，与 2025 年退役分化分开。',rows:j===1?['b1',228,'b3','b0','b2'].map(id=>[id,4,10]):[['b1',5,'10–12','其中含 2 组热身'],[708,3,'10–12'],[344,3,'10–12'],['b5',3,'10–12'],[196,3,'10–12'],[78,3,12]]})),
 {key:'jayQuad',a:3,name:'腿部 · 股四头',edition:'股四头专项配表',publisher:'Muscle & Fitness',url:'https://www.muscleandfitness.com/flexonline/training/cutler-s-quads/',section:'Cutler’s Quad Routine',scope:'最后一项为原地弓步，每腿单独计次。',rows:[['b21',4,10],['b20',3,'15–20','45° 腿举'],[310,3,'8–10'],[721,4,'8–10'],[1089,2,8,'每腿']]},
 {key:'dyBack',a:4,name:'背部 · 工作组与热身',edition:'背部专项配表',publisher:'Muscle & Fitness',url:'https://www.muscleandfitness.com/flexonline/training/hardcore-routines-dorian-yates-back/',section:'Dorian Yates’ Back Workout',scope:'首项在下拉与器械上拉中二选一，表中选下拉。另列热身，原表星号涉及强化技术，未加入额外组。',rows:[[1023,1,'8–10','或器械上拉 · 另热身 2 组'],[598,1,'8–10','另热身 1 组'],[426,1,'8–10','单臂'],['b9',1,'8–10'],['b36',1,'10–12'],[47,1,8,'另热身 1 组']]},
 {key:'dy',a:4,name:'胸部 · 工作组与热身',edition:'公开训练表 · 年份未列',publisher:'Muscle & Fitness',url:'https://www.muscleandfitness.com/routine/workouts/chest-exercises/dorian-yates-chest-workout/',section:'Routine · Exercise 1–4',scope:'组数为工作组。原文标注的热身另列，不计入下方工作组总数。',rows:[[715,1,'8–10','另热身 2–3 组'],[421,1,'8–10','原表 Hammer Strength · 另热身 1–2 组'],[344,1,'8–10','另热身 1 组'],['b2',1,'10–12']]}
];
const authorName=i=>['CB','罗尼','阿诺德','杰伊','耶茨'][i];
const sourceFor=k=>sourceSessions.find(s=>s.key===k);
function sourcePlan(s){
 const t=entry(authorName(s.a)+' · '+s.name);t.origin=s.key;t.targets={};
 for(const [code,sets,reps,detail='',unit='次'] of s.rows){
  const i=typeof code==='string'?+code.slice(1):moves.findIndex(m=>m.preset===code);
  if(i<0)throw Error('Missing exercise '+code);
  t.ids.push(i);t.targets[i]={sets,reps,detail,unit}
 }
 return t
}
function splitDay(a,j){
 const name=athletes[a].days[j],rest=name==='休息';
 if(a===2&&!rest)return sourcePlan(sourceFor('arn'+j%3));
 return {...entry(rest?'休息':authorName(a)+' · '+name),rest,split:a}
}
function targetText(t,i){
 const b=t.blocks?.[i],v=t.targets?.[i];
 if(b?.length)return b.map(x=>x.kind+' '+x.count+'组 × '+(x.chooseWeight?x.reps+' 次':spec(x))).join(' / ');
 if(v)return (v.sets==null?'组数未披露':v.sets+' 组')+' × '+(v.reps==null?'次数未披露':v.reps+' '+v.unit);
 return '组次待定'
}
function totals(t){
 let lo=0,hi=0,missing=0;
 for(const i of t.ids){
  const b=t.blocks?.[i],s=b?.length?sum(b.map(x=>x.count)):t.targets?.[i]?.sets;
  if(!s){missing++;continue}
  const a=String(s).split('–').map(Number);lo+=a[0];hi+=a[a.length-1]
 }
 return t.rest?'休息日':!t.ids.length?'仅有部位 · 待选动作':t.ids.length+' 个动作 · '+(missing===t.ids.length?'组数待定':(missing?'已知 ':'')+lo+(hi!==lo?'–'+hi:'')+(t.origin?.startsWith('dy')?' 个工作组':' 组')+(missing?' · '+missing+' 项待补':''))
}
function exerciseRows(t,schedule=false){
 return t.ids.map((i,j)=>{
 const v=t.targets?.[i],n=t.blocks?.[i]?.length?'':v?.detail;
 return btn(schedule&&!t.done?'dayMove:'+t.id+'_'+i:'detail:'+i,'<span class="ord">'+pad(j+1)+'</span><span class="grow"><b>'+safe(moves[i].n)+'</b>'+(n?'<small>'+safe(n)+'</small>':'')+'</span><span class="dose">'+safe(targetText(t,i))+'</span>','rx')
 }).join('')
}
function attribution(t){
 const s=sourceFor(t.origin);
 if(s)return row('<small>'+safe((t.edited?'个人调整 · ':'')+s.publisher)+'</small>',link('evidence:'+s.key,'核对原表 ↗'));
 if(t.split!=null&&athletes[t.split])return row('<small>仅有分化资料</small>',link('splitLink:'+t.split,'查看分化出处 ↗'));
 return ''
}
function proof(s){
 return card('<b>'+safe(s.publisher)+' · '+safe(s.edition)+'</b>',note(s.section),note(s.scope),pair(link('refLink:'+s.key,'打开报道 ↗'),s.video?link('film:'+s.key,'训练视频 ↗'):''))
}
screens.athletes=()=>{
 title='运动员训练库';
 return note('点开训练表就能查看动作、组次和出处。')+card(athletes.map((a,i)=>line('athlete:'+i,'gym',a.name,sourceSessions.filter(s=>s.a===i).length+' 张训练表 · '+a.days.length+' 日分化 · 饮食资料')).join(''))
};
screens.athlete=()=>{
 let a=athletes[ath];title=a.name;
 return sect('公开训练表',pill('可加入日程'))+card(sourceSessions.filter(s=>s.a===ath).map(s=>line('session:'+s.key,'gym',s.name,s.edition+' · '+totals(sourcePlan(s)))).join(''))+
 sect('分化与休息日',link('source:0','分化出处 ↗'))+card('<b>'+safe(a.period)+'</b>',note(ath===2?'同一方案列有每天的动作及目标组次。':'分化只列肌群和休息。排入日程后可自己补动作。上方单次训练来自独立资料。'),a.days.map((d,i)=>line('athDay:'+i,'cal','第 '+(i+1)+' 天 · '+d,totals(splitDay(ath,i)))).join(''),pair(light('copyCycle','存为循环'),green('series','按日期排整轮')))+
 sect('饮食资料',link('source:1','原文 ↗'))+card('<b>'+safe(a.stage)+'</b>',note(a.meal.join('、')),note(ath===2?'采访只列食材，这份搭配由应用重组。':'未写克数的份量需自行输入。'),light('athMeal','复制到常吃组合'))
};
screens.session=()=>{
 const s=sourceFor(args),t=sourcePlan(s);title=t.name;
 foot=pair(light('keepSource:'+s.key,'存为模板'),green('placeSource:'+s.key,'加入所选日期'));
 return row(dateInput(),pill('训练安排'))+sect(totals(t))+card(exerciseRows(t))+proof(s)
};
screens.evidence=()=>{
 const s=sourceFor(args);title='原始训练表';return sect(authorName(s.a)+' · '+s.name)+card(exerciseRows(sourcePlan(s)))+proof(s)
};
screens.splitDay=()=>{
 const t=splitDay(ath,+args);title='第 '+(+args+1)+' 天 · '+athletes[ath].days[+args];
 foot=t.rest?green('restDay','设为休息日'):pair(light('changeSplit','自己编排'),green('placeSplit','加入所选日期'));
 return row(dateInput(),link('source:0','分化出处 ↗'))+card(t.rest?note('这一天安排休息'):exerciseRows(t)||note('资料只列出部位。可以先排日期，再自行选择动作和组次。'))
};
Object.assign(commands,{
 session:k=>go('session',k),evidence:k=>go('evidence',k),
 refLink:k=>openSource(sourceFor(k).url),film:k=>openSource(sourceFor(k).video),
 splitLink:k=>openSource(athletes[+k].sources[0]),
 placeSource:k=>assign(sourcePlan(sourceFor(k))),
 keepSource:k=>{addTemplate(sourcePlan(sourceFor(k)));tab('plan');notify('已存为模板，尚未排日期')},
 copyCycle:()=>scheduleNewCycle(authorName(ath)+' · '+athletes[ath].period,athletes[ath].days.map((_,j)=>splitDay(ath,j))),
 athDay:k=>go('splitDay',k),placeSplit:()=>assign(splitDay(ath,+args)),changeSplit:()=>draft(splitDay(ath,+args)),
 series:()=>go('series','ath')
});
