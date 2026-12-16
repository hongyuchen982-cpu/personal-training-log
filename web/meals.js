'use strict';
const portions=['g','mL','个','根','片','袋','盒','勺','斤','两','份','块','杯','碗','包'];
function referenceFood(i){
 let [id,n,q,u,portion,values]=srFoods[i];
 return {...newFood(n,u,q),source:'估算',fdc:id,portion,basis:'100g',macros:values.slice()}
}
const commonFoods=[['燕麦','g',60],['无糖豆奶','mL',250],['鸡蛋','个',2],['香蕉','根',1],['米饭','g',180],['鸡胸肉','g',100],['鸡腿','个',1],['全麦面包','片',2],['北豆腐','g',100],['蔬菜','g',100],['乳清','勺',1],['虾仁','g',100]];
const newFood=(name='',unit='份',amount=1)=>({id:uid(),name,unit,amount,basis:'份量',portion:null,pack:null,count:null,macros:[null,null,null,null],source:'未填',condition:'不详'});
const nutritionNames=['热量','蛋白质','碳水','脂肪'];
function nutrition(x){
 let k=x.amount;
 if(x.basis==='100g'){
  if(x.unit==='g')k/=100;
  else if(x.unit==='斤')k*=5;
  else if(x.unit==='两')k/=2;
  else if(x.pack>0&&x.count>0)k*=x.pack/x.count/100;
  else if(x.portion>0)k*=x.portion/100;
  else k=null;
 }else if(x.basis==='100mL'){
  if(x.unit==='mL')k/=100;
  else if(x.portion>0)k*=x.portion/100;
  else k=null;
 }
 return x.macros.map(n=>n==null||k==null?null:fmt(n*k))
}
function aggregate(meals){
 let values=[0,0,0,0],missing=[0,0,0,0],estimated=false;
 for(const m of meals){
  if(!m.items.length)missing=missing.map(n=>n+1);
  m.items.forEach(x=>{
   if(x.source==='估算')estimated=true;
   nutrition(x).forEach((v,i)=>{if(v===null)missing[i]++;else values[i]+=v})
  })
 }
 return {values:values.map(fmt),missing,estimated}
}
function displayCalories(m){
 const {values,missing}=aggregate([m]);
 return (missing[0]&&!values[0]?'热量待补':values[0]+' kcal'+(missing[0]?' 起':''))+' · '+m.items.length+' 项'
}
function nutritionCard(details=false){
 const list=here(db.meals),{values:v,missing,estimated}=aggregate(list),goal=db.prefs.limits;
 const macros=v.slice(1).map((val,i)=>`<div class="measure"><div class="row"><span>${nutritionNames[i+1]}</span><b>${missing[i+1]&&!val?'待补':val+' g'+(missing[i+1]?' +':'')}</b></div>${goal[i+1]?'<div class="bar"><div style="width:'+Math.min(100,val/goal[i+1]*100)+'%;background:'+['#3c7ee9','#ebaa4d','#46ad87'][i]+'"></div></div>':''}</div>`).join('');
 let filled=goal[0]?Math.min(100,v[0]/goal[0]*100):0;
 let calories=missing[0]&&!v[0]?'待补':v[0].toLocaleString('zh-CN');
 let dial=`<div class="dial"><svg viewBox="0 0 120 120" width="104" height="104"><circle cx="60" cy="60" r="52" stroke="var(--soft)" stroke-width="9" fill="none"/>${filled?'<circle cx="60" cy="60" r="52" fill="none" stroke="var(--brand)" stroke-linecap="round" stroke-width="9" pathLength="100" stroke-dasharray="'+filled+' 100" transform="rotate(-90 60 60)"/>':''}</svg><span><b>${calories}</b><small>${goal[0]?'/ '+goal[0]+' ':''}kcal</small></span></div>`;
 return '<div class="card food">'+row(link('meals',(viewDay===date()?'今日饮食':'饮食记录')+'　'+list.length+' 餐 ›'),link('mealNew',ic('plus')+'记一餐'))+
 (db.theme==='B'?'<strong>'+calories+'</strong> kcal<div class="mac">'+macros+'</div>':'<div class="stat">'+dial+'<div class="grow">'+macros+'</div></div>')+
 (missing.some(Boolean)?note('仅合计已知值。'+nutritionNames.map((x,j)=>missing[j]?x+'缺 '+missing[j]+' 项':'').filter(Boolean).join('，')):'')+(estimated?note('含估算值'):'')+'</div>'
}
function mealLines(list,target='mealOpen'){
 return list.map(m=>line(target+':'+m.id,m.photo?'<img alt="" class="thumb" src="'+photoUrl(m.photo)+'">':'meal',m.name,m.time+'　'+displayCalories(m))).join('')
}
function useMeal(t=null,asNew=true){
 db.mealDraft=t?dup(t):{id:uid(),name:'',day:viewDay,time:clock(),items:[],photo:null,note:''};
 if(t&&asNew){let m=db.mealDraft;m.id=uid();m.day=viewDay;m.time=clock();m.photo=null;delete m.ref}
 go('mealEdit')
}
function templateFrom(m){return {name:m.name||'我的餐单',id:uid(),time:m.time,items:dup(m.items),note:m.note||''}}
function addToMeals(m){
 if(!m.items.length&&!m.photo)return notify('先添加食物或照片');
 if(!m.day||m.day>date()||!m.time)return notify('核对日期和时间，未来餐食可先存为计划');
 if(!m.name)m.name=m.items.map(x=>x.name).join('、').slice(0,40)||'餐食照片';
 const target=find(db.meals,m.id);
 if(target)Object.assign(target,dup(m));else db.meals.push(dup(m));
 if(m.ref){const t=find(db.menu,m.ref);if(t)t.done=m.id}
 db.mealDraft=null;viewDay=m.day;tab('meals');notify('已记录 '+m.name)
}
screens.meals=()=>{
 title='饮食记录';foot=pair(light('foods','食物库'),green('mealNew','＋ 记一餐'));
 return row(dateInput(),link('targets','设置目标'))+nutritionCard(true)+sect('实际吃过')+
 card(mealLines(here(db.meals))||note('当天还没有记录'))+sect('计划餐食')+card(mealLines(here(db.menu).filter(t=>!t.done),'menuOpen')||note('餐食计划确认实吃后才统计。'))+
 sect('我的组合')+card(db.mealTemplates.map(t=>line('myMeal:'+t.id,'meal',t.name,displayCalories(t))).join('')||note('在记一餐页面把常吃的内容另存为组合。'))
};
screens.mealNew=()=>{
 title='记一餐';
 return (db.mealDraft?card(line('resumeMeal','edit','继续未完成的餐食',db.mealDraft.name),link('discardMeal','放弃草稿')):card(line('emptyMeal','plus','手动记录或拍照','允许先拍照，稍后补份量')))+
 sect('复用常吃组合')+card(db.mealTemplates.map(t=>line('quickMeal:'+t.id,'meal',t.name,displayCalories(t))).join('')||note('还没有保存的组合'))+
 sect('最近吃过')+card(db.meals.slice().reverse().slice(0,6).map(t=>line('repeatMeal:'+t.id,'meal',t.name,t.day+'　'+displayCalories(t))).join('')||note('暂无记录'))
};
function photoUrl(id){return native?'media/'+encodeURIComponent(id)+'.jpg':id}
screens.mealEdit=()=>{
 title='餐食详情';const m=db.mealDraft,existed=find(db.meals,m.id);
 foot=pair(light('mealTemplate','另存组合'),green('recordMeal',existed?'保存修改':'确认实吃'));
 const totals=aggregate([m]);
 return form(input('mealName','餐名，留空自动生成',m.name,'text','maxlength="50"'),pair(input('mealDate','日期',m.day,'date'),input('mealTime','时间',m.time,'time')),
 card(m.items.map((x,j)=>line('item:'+j,'meal',x.name,x.amount+' '+x.unit+' · '+(nutrition(x)[0]??'待补')+' kcal')).join(''),link('addFood',ic('plus')+'添加食物'),note(displayCalories(m)+(totals.missing.some(Boolean)?' · 营养待补':''))),
 input('mealNote','备注、做法或感受',m.note),
 m.photo?'<img class="bodyphoto" alt="本餐照片" src="'+photoUrl(m.photo)+'">'+link('rmPhoto','移除照片'):
 pair(light('camera','拍照'),light('album','选择照片'))+'<input hidden type="file" accept="image/*" id="photoPick">',
 !existed?light('asMenu','只存为计划餐食'):btn('removeMeal','删除这一餐','warn wide'))
};
screens.foods=()=>{
 title=adding?'选食物':'食物库';
 foot=green('freshItem','＋ 自定义食物');
 return sect('常用食物')+card(db.foods.map(x=>line('savedItem:'+x.id,'meal',x.name,x.amount+' '+x.unit+' · '+x.source)).join('')||note('首次使用时可填写包装营养并保存。'))+
 sect('离线营养参考')+note('按可食部分估算，鸡蛋、香蕉和面包可调整每份克数。以实物包装为准。')+
 card(srFoods.map(([id,n,q,u,portion,m],i)=>line('refFood:'+i,'meal',n,m[0]+' kcal / 100 g　·　'+q+' '+u)).join(''))+
 sect('仅记录名称与份量')+card(commonFoods.map(([name,u,v],i)=>line('common:'+i,'meal',name,v+' '+u)).join(''))
};
let adding=false,ingredient,editItem=-1;
function editFood(x,index=-1){ingredient=dup(x);editItem=index;go('ingredient')}
screens.ingredient=()=>{
 title='食物与份量';const x=ingredient;
 foot=adding?pair(light('storeFood','另存到食物库'),green('addItem',editItem<0?'加入餐食':'保存份量')):green('storeFood','存入食物库');
 return (x.fdc?info('USDA · FDC '+x.fdc+'　每 100 克可食部分。选择毫升时需输入换算。'): '')+form(input('foodName','食物名称',x.name),pair(num('quantity','份量',x.amount),sel('portion','单位',portions,x.unit)),
 pair(sel('condition','状态',['不详','生重','熟重','带皮','去皮','带骨','包装成品'],x.condition),sel('sourceType','营养来源',['未填','包装','自填','估算'],x.source)),
 sel('basis','以下营养数据按什么计算',[['份量','每 1 个所选单位'],['100g','每 100 克'],['100mL','每 100 毫升']],x.basis),
 pair(num('m0','热量 kcal',x.macros[0]),num('m1','蛋白质 g',x.macros[1])),pair(num('m2','碳水 g',x.macros[2]),num('m3','脂肪 g',x.macros[3])),
 num('grams','每个单位折合克数或毫升数',x.portion),
 pair(num('pack','整包克数',x.pack),num('count','整包共有几份',x.count)),
 note('填整包克数和份数可按片换算，优先使用包装数据。没有换算依据的字段允许留空。'),
 adding&&editItem>=0?btn('delItem','从这餐移除','warn wide'):'')
};
function readItem(){
 let f=atPage(),n=k=>f[k]===''?null:Number(f[k]);
 const x={fdc:ingredient.fdc||null,name:f.foodName,amount:+f.quantity,unit:f.portion,condition:f.condition,source:f.sourceType,basis:f.basis,macros:[0,1,2,3].map(i=>n('m'+i)),portion:n('grams'),pack:n('pack'),count:n('count'),id:uid()};
 if(!x.name||!(x.amount>0)||[...x.macros,x.portion,x.pack,x.count].some(v=>v!=null&&(!Number.isFinite(v)||v<0)))return notify('请检查名称、份量及营养值');
 if(x.macros.some(v=>v!==null)&&x.source==='未填')x.source='自填';return x
}
screens.myMeal=()=>{
 const t=find(db.mealTemplates,args);title='常吃组合';
 foot=pair(light('mealSchedule','安排到该日'),green('quickMeal:'+t.id,'调整后记入'));
 return card('<h2>'+safe(t.name)+'</h2>',note(displayCalories(t)),t.items.map(x=>'<div class="line">'+safe(x.name)+'　'+x.amount+' '+safe(x.unit)+'</div>').join(''))+sect('选择日期')+dateInput()+btn('delCombo','删除组合','warn wide')
};
function pickPhoto(cam){
 if(native){persist();native.photo(cam);return}
 const input=$('#photoPick');if(cam)input.setAttribute('capture','environment');else input.removeAttribute('capture');
 input.click()
}
window.onPicture=id=>{if(db.mealDraft&&id){db.mealDraft.photo=id;go('mealEdit','',false)}};
Object.assign(commands,{
 meals:()=>go('meals'),mealNew:()=>go('mealNew'),emptyMeal:()=>useMeal(),resumeMeal:()=>go('mealEdit'),
 discardMeal:()=>ask('放弃未保存的餐食？',()=>{db.mealDraft=null;render()}),
 quickMeal:id=>useMeal(find(db.mealTemplates,id)),repeatMeal:id=>useMeal(find(db.meals,id)),mealOpen:id=>useMeal(find(db.meals,id),false),
 menuOpen:id=>{const t=find(db.menu,id);useMeal(t);db.mealDraft.ref=id;db.mealDraft.day=t.day;render()},
 foods:()=>{adding=false;go('foods')},addFood:()=>{adding=true;go('foods')},
 item:j=>{adding=true;editFood(db.mealDraft.items[j],+j)},savedItem:id=>editFood(find(db.foods,id)),
 refFood:k=>editFood(referenceFood(+k)),common:k=>editFood(newFood(...commonFoods[k])),freshItem:()=>editFood(newFood()),
 storeFood:()=>{let x=readItem();if(!x)return;db.foods.unshift(x);notify('已保存食物');if(!adding)back()},
 addItem:()=>{let x=readItem();if(!x)return;
 if(editItem<0)db.mealDraft.items.push(x);else db.mealDraft.items[editItem]=x;
 if(stack[stack.length-1]?.[0]==='foods')stack.pop();back()},
 delItem:()=>{db.mealDraft.items.splice(editItem,1);back()},
 mealTemplate:()=>{const t=templateFrom(db.mealDraft);if(!t.items.length)return notify('请先选食物');
 db.mealTemplates.unshift(t);notify('已另存组合')},recordMeal:()=>addToMeals(db.mealDraft),
 asMenu:()=>{let m=db.mealDraft;if(!m.day||!m.time||!m.items.length)return notify('请先填写日期和食物');db.menu.push({...templateFrom(m),day:m.day});viewDay=m.day;db.mealDraft=null;tab('meals')},
 myMeal:id=>go('myMeal',id),mealSchedule:()=>{db.menu.push({...templateFrom(find(db.mealTemplates,args)),day:viewDay});tab('meals')},
 delCombo:()=>ask('删除组合？既有记录将保留。',()=>{remove(db.mealTemplates,args);tab('meals')}),
 removeMeal:()=>ask('删除这餐和关联照片？',()=>{remove(db.meals,db.mealDraft.id);db.menu.filter(x=>x.done===db.mealDraft.id).forEach(x=>delete x.done);db.mealDraft=null;tab('meals')}),
 athMeal:()=>{const a=athletes[ath];let t=templateFrom({name:a.name+' · 餐食参考',time:clock(),items:a.meal.map(n=>{const v=n.match(/^(.+?) ([0-9]+) (.+)$/);return v?newFood(v[1],v[3],+v[2]):newFood(n)}),note:a.stage+'。复制示例，份量与营养请自行核对。'});db.mealTemplates.unshift(t);go('myMeal',t.id)},
 camera:()=>pickPhoto(true),album:()=>pickPhoto(false),rmPhoto:()=>{db.mealDraft.photo=null;render()}
});
