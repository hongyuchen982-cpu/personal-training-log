'use strict';
const presets=new Map(additions.map(a=>[a[1],a]));
const baseGear='杠铃 哑铃 龙门架 蝴蝶机 推胸机 双杠 单杠 杠铃 高位下拉机 坐姿划船机 挂片器械 哑铃 哑铃 龙门架 蝴蝶机 龙门架 哑铃 杠铃 哑铃 深蹲架 腿举机 腿屈伸机 腿弯举机 杠铃 徒手 龙门架 髋外展机 单杠 徒手 龙门架 徒手 跑步机 健身车 跑步机 跑步机 提踵机 罗马椅 哑铃'.split(' ');
const deviceNames={barbell:'杠铃',dumbbell:'哑铃',cable:'龙门架',machine:'固定器械','body only':'徒手',kettlebells:'壶铃','e-z curl bar':'曲杆'};
const special={1200:'龙门架',1201:'自由重量',1202:'自由重量',1021:'坐姿划船机',1022:'坐姿划船机',102:'深蹲架',287:'深蹲架',875:'深蹲架',834:'六角杠',2:'卷腹机',3:'健腹轮',189:'健身球',358:'横杠',820:'杠铃片',295:'杠铃片',761:'提踵机',209:'臂屈伸机',464:'弯举机',465:'弯举机',467:'臂屈伸机',466:'推肩机',136:'提踵机',461:'T杠',825:'T杠',426:'挂片器械',261:'椭圆机',749:'爬楼机',619:'划船机',621:'跑步机',615:'跳绳',68:'战绳',702:'雪橇',289:'跳箱',1043:'自由重量',1121:'下斜凳',1088:'腿弯举机',1089:'自由重量',1004:'推胸机',1005:'龙门架',1061:'龙门架',1027:'坐姿划船机',1062:'弯举机',1102:'臀部后踢机',1040:'侧平举机',1002:'蝴蝶机',1025:'背部训练机',1026:'背部训练机',1024:'龙门架'};
function device(i){
 if(i<38)return baseGear[i];
 const {n,preset:k}=moves[i];
 if(k===36)return "弹力带";
 if(special[k])return special[k];
 for(const w of ['史密斯','哑铃','壶铃','绳索','哈克','挂片','辅助','杠铃','腿举','腿屈伸','腿弯举','髋内收','髋外展','单杠','双杠','引体','提踵','划船机','罗马椅','弹力带','悬挂'])
 if(n.includes(w))return ({绳索:'龙门架',引体:'单杠',辅助:'辅助单双杠',挂片:'挂片器械',哈克:'哈克机',腿举:'腿举机',腿屈伸:'腿屈伸机',腿弯举:'腿弯举机',髋内收:'髋内收机',髋外展:'髋外展机',提踵:'提踵机',史密斯:'史密斯机'})[w]||w;
 return deviceNames[presets.get(k)?.[3]]||(k>=1000?n:'其他')
}
function installCatalog(d){
 // Append only. Existing custom movement indexes in logs and old backups must never move.
 const keys=new Set(d.custom.map(m=>m.preset));
 for(const [g,preset,n,e] of additions)if(!keys.has(preset)){
  const unit=preset===1202?'英尺':preset===1120||[68,475,702].includes(preset)?'秒':g===7&&![373,289].includes(preset)?'分钟':
    /辅助/.test(n)?'辅助 kg':preset===864?'负重 kg':/哑铃|壶铃/.test(n)?'每手 kg':
    /单臂|挂片|单腿腿|飞鸟.*绳索/.test(n)||[273,341,435,1005,1200].includes(preset)?'单侧 kg':
    e==='body only'||[3,36,373,289,1089,1121].includes(preset)?'自重':'总重 kg';
  d.custom.push({n,g,unit,preset})
 }
}
function aliases(i){
 const {n,preset}=moves[i],d=device(i);
 return [n,d,presets.get(preset)?.[6]||'',d==='龙门架'?'拉力器 绳索 滑轮 飞鸟架 cable 大飞鸟 小飞鸟':'',
 /腰带深蹲/.test(n)?'犀牛蹲 腰带蹲 belt squat rhino':'',/腿举/.test(n)?'倒蹬 蹬腿机 腿推机 leg press':'',/哈克/.test(n)?'哈肯 hack':'',/推胸|卧推/.test(n)?'推胸 卧推 bench press':'',
 /髋外展/.test(n)?'外展 臀外展 开腿':'',/髋内收/.test(n)?'夹腿 内收':'',/史密斯/.test(n)?'史密斯 史密斯架 smith':'',
 /罗马尼亚/.test(n)?'rdl':'',/腿屈伸/.test(n)?'踢腿 腿伸展':'',/腿弯举/.test(n)?'勾腿 腿屈曲':'',
 /蝴蝶机/.test(d)?'夹胸机 反向飞鸟机':'',/挂片/.test(d)?'悍马 hammer 分动':'',/爬楼/.test(n)?'楼梯机 登阶机':'',
 /健身车|动感单车/.test(d)?'自行车 单车 骑行':'',/划船/.test(n)?'划船':'',/弯举/.test(n)&&/牧师/.test(n)?'斜托 传教士':'',
 d==='深蹲架'?'杠铃 蹲架':'',/推肩|推举/.test(n)?'肩推':'',/髋外展|髋内收|腿弯举|腿屈伸|推胸机|背部训练机|高位下拉机|蝴蝶机|坐姿划船机|弯举机|提踵机/.test(d)?'插片 插销式 固定器械':''].join(' ').toLowerCase()
}
const allGear=()=>[...new Set(moves.map((_,i)=>device(i)))].sort((a,b)=>a.localeCompare(b,'zh'));
function gearOptions(){
 return [['','全部器械'],['收藏','★ 我的收藏'],['常练','常练动作'],['器械','固定器械类'],...allGear().map(v=>[v,v])]
}
function matchesMove(i){
 const m=moves[i],d=device(i);
 if(search&&!search.toLowerCase().split(/\s+/).every(w=>aliases(i).includes(w)))return false;
 if(equipment==='器械')return !['哑铃','杠铃','杠铃片','徒手','双杠','单杠','自由重量','壶铃','曲杆','六角杠','其他'].includes(d);
 if(equipment&&!['常练','收藏'].includes(equipment))return d===equipment;
 return !!search||!!equipment||m.g===group
}
function photoPath(i,j){
 if(i<38)return 'assets/motion'+i+'-'+j+'.jpg';
 const k=moves[i].preset;
 return presets.get(k)?.[7]?'assets/fit'+k+'-'+j+'.jpg':''
}
const movePic=i=>photoPath(i,1)?'<img loading="lazy" alt="" class="thumb" src="'+photoPath(i,1)+'">':equip(i);
const musclesCN={chest:'胸肌',triceps:'肱三头肌',biceps:'肱二头肌',shoulders:'三角肌',lats:'背阔肌',quadriceps:'股四头肌',hamstrings:'大腿后侧',glutes:'臀肌',calves:'小腿',forearms:'前臂',traps:'斜方肌',abdominals:'腹肌',adductors:'大腿内侧','lower back':'下背','middle back':'中背'};
function areaCode(i){
 const a=presets.get(moves[i].preset);
 return ({chest:'chest',triceps:'tri',biceps:'bi',shoulders:/后束|反向飞鸟|俯卧哑铃飞鸟/.test(a?.[2])?'rear':'shoulder',lats:'lat',quadriceps:'quad',hamstrings:'ham',glutes:'glute',calves:'calf',traps:'trap',abdominals:'abs','lower back':'lower','middle back':'back'})[a?.[4]]
}
function extraDetail(i){
 const m=moves[i],a=presets.get(m.preset);
 if(!a)return '';
 const alt=moves.map((x,j)=>[x,j]).filter(([x,j])=>j!==i&&x.g===m.g&&device(j)===device(i)).slice(0,3);
 return (a[7]?sect('真人动作示范')+'<div class="motion">'+[0,1].map(j=>btn('zoom:'+j,'<img alt="姿态 '+(j+1)+'" src="'+photoPath(i,j)+'">')).join('')+'</div>'+note('点图放大 · Free Exercise DB · '+a[6]):note('此变式暂无对应示范图'))+
 card(row(...[areaCode(i)?diagram(i):equip(i),'<div class="grow"><small>器械</small><b>'+safe(device(i))+'</b><br><small>主要部位</small><b>'+safe(musclesCN[a[4]]||groups[m.g])+'</b>'+ (a[5]?note('协同 · '+a[5].split(',').map(x=>musclesCN[x]||x).join('、')):'')+'</div>']))+
 (alt.length?sect('同类动作')+alt.map(([x,j])=>line('detail:'+j,movePic(j),x.n,device(j))).join(''):'')
}

screens.gear=()=>{
 title='按器械选动作';
 const bins=[['自由重量与支架',/^(哑铃|杠铃|杠铃片|壶铃|六角杠|曲杆|自由重量|深蹲架|史密斯机|龙门架|T杠)$/],['有氧与体能',/椭圆机|爬楼机|跑步机|^划船机$|健身车|单车|登山机|雪橇|战绳|跳绳|跳箱|滑雪/],['下肢与臀部',/腿|臀|髋|提踵|深蹲|哈克/],['上肢器械',/推胸|蝴蝶|推肩|侧平举|弯举|臂屈伸|背部|高位下拉|坐姿划船|挂片|辅助|固定器械/],['自重、核心与其他',/.*/]];
 const counts=new Map();
 moves.forEach((m,i)=>counts.set(device(i),(counts.get(device(i))||0)+1));
 return bins.map(([n,re])=>{
  const list=[...counts].filter(x=>re.test(x[0])).sort((a,b)=>b[1]-a[1]);
  list.forEach(([k])=>counts.delete(k));
  return list.length?sect(n)+'<div class="gearList">'+list.map(([k,count])=>btn('useGear:'+k,safe(k)+'<small>'+count+'</small>',equipment===k?'on':'')).join('')+'</div>':''
 }).join('')
};
commands.gear=()=>go('gear');
commands.useGear=k=>{
 equipment=k;search='';
 const dest=stack.at(-1)?.[0];
 if(dest==='pick'||dest==='catalog'){back();$('.area').scrollTop=0}
 else go('catalog')
};

