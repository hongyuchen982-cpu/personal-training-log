'use strict';
const isToday=()=>viewDay===date();
function dayContent(){
 return here(db.logs).map(t=>line('report:'+t.id,'gym',t.name,t.time+' · '+t.status+' · '+sessionStats(t))).join('')+
 mealLines(here(db.meals))+
 here(db.weights).map(x=>line('weight:'+x.id,'scale',x.kind,x.time,'<b>'+x.kg+' kg</b>')).join('')+
 (resting()?line('unrest','clock','已记休息','点击撤销休息'):'')
}
function mean(start){
 const list=Array.from({length:7},(_,i)=>here(db.weights,offset(date(),-start-i)).filter(x=>x.kind==='晨重').sort(earlier)[0]?.kg).filter(x=>x>0);
 return list.length?fmt(sum(list)/list.length)+' kg · '+list.length+' 天':'暂无晨重'
}
screens.stats=()=>{
 title='回顾';
 const list=db.logs.filter(x=>x.day>=offset(date(),-6)&&x.day<=date());
 return row(dateInput(),link('settings','设置与备份'))+card(
 sect('近 7 天',link('calendar','日历 ›')),row('<span>训练 '+new Set(list.map(x=>x.day)).size+' 天</span>','<b>'+list.length+' 次训练</b>'),
 line('body','scale','本周晨重均值 · '+mean(0),'前 7 天　'+mean(7)),note('每个有记录的日期只取最早一次晨重。'))+
 sect(display(viewDay)+' 的记录',link('body','记录身体'))+card(dayContent()||note('当天尚无实绩'),note(db.notes[viewDay]||''))+
 sect('最近训练')+card(db.logs.slice().sort(earlier).reverse().slice(0,20).map(t=>line('report:'+t.id,'gym',t.name,t.day+'　'+sessionStats(t))).join('')||note('尚无已结束训练'))+
 line('catalog','stats','按动作查看表现','选择动作可看各次实绩')
};
screens.body=()=>{
 title='身体与感受';foot=green('noteSave','保存当日感受');
 return row(dateInput(),link('weight','＋ 称重'))+card(here(db.weights).map(x=>line('weight:'+x.id,'scale',x.kg+' kg · '+x.kind,x.time+'　'+x.text)).join('')||note('支持同一天多次称重'))+
 sect('当日感受')+`<label class="field"><textarea rows="4" name="daily" placeholder="睡眠、精力、训练感受或不适">${safe(db.notes[viewDay]||'')}</textarea></label>`+
 note('这些记录只用于个人回顾。')
};
screens.weight=()=>{
 const x=find(db.weights,args);title='称重';foot=green('weigh','保存称重');
 return card(form(num('kg','体重 kg',x?.kg),sel('condition','称重条件',['晨重','餐后','训练前','训练后','其他'],x?.kind||'晨重'),input('wt','时间',x?.time||clock(),'time'),input('text','备注',x?.text)))+
 (x?btn('delWeight','删除这条称重','warn wide'):'')
};
screens.settings=()=>{
 title='设置与备份';
 return sect('外观')+'<div class="pills">'+['A 力量日志','B 训练现场','C 日常平衡'].map((n,i)=>btn('theme:'+'ABC'[i],n,db.theme==='ABC'[i]?'on':'')).join('')+'</div>'+
 card(line('targets','meal','营养目标和休息时长',db.prefs.rest+' 秒组间休息'))+
 sect('本机数据')+card(note('记录仅存本机，清除应用数据或卸载前请先导出。备份包含个人记录和照片，请放在私人位置。文件未额外加密。'),
 line('export','plan','导出备份',db.logs.length+' 次训练 · '+db.meals.length+' 餐'),line('import','lib','从备份恢复','预览后选择是否替换本机记录'))+
 note('个人训练记录 · 试用版　'+(native?native.version():'浏览器预览'))
};
screens.targets=()=>{
 title='个人偏好';foot=green('saveTargets','保存偏好');
 return card(form(num('seconds','组间休息秒数，0 表示关闭',db.prefs.rest),note('营养目标可留空，留空时只显示已记录的合计。'),...limits.map((n,j)=>num('goal'+j,n,db.prefs.limits[j]))))
};
Object.assign(commands,{
 settings:()=>go('settings'),targets:()=>go('targets'),
 theme:c=>{db.theme=c;render()},saveTargets:()=>{
 let rest=+get('seconds'),goals=limits.map((_,j)=>get('goal'+j)?+get('goal'+j):null);
 if(!Number.isInteger(rest)||rest<0||rest>3600||goals.some(x=>x!==null&&!(x>0)))return notify('请检查秒数或目标值');
 db.prefs.rest=rest;db.prefs.limits=goals;back()},
 today:()=>{viewDay=date();tab('home')},day:d=>{viewDay=d;tab('home')},calendar:()=>go('calendar'),
 body:()=>go('body'),noteSave:()=>{db.notes[viewDay]=get('daily');back()},weight:k=>go('weight',k),
 weigh:()=>{const kg=+get('kg');if(!get('wt')||viewDay>date()||kg<=0||kg>1000)return notify('请检查时间、日期和重量');
 let x=find(db.weights,args);const t={day:viewDay,time:get('wt'),kg,kind:get('condition'),text:get('text')};
 if(x)Object.assign(x,t);else db.weights.push({...t,id:uid()});back()},
 delWeight:()=>ask('删除这次称重？',()=>{remove(db.weights,args);back()})
});
