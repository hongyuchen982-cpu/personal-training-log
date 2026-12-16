const icons={cal:"M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M9 15l2 2 4-4",home:"M3 10 12 3l9 7v10H3z M9 20v-6h6v6",plan:"M5 5h14v16H5z M9 3h6v4H9z M9 12h6 M9 16h4",lib:"M4 4h4v16H4z M11 4v16 M15 5l3-1 4 15-3 1z",stats:"M4 20V12 M12 20V4 M20 20V8",gym:"M2 10v4 M5 6v12 M8 8v8 M8 12h8 M16 8v8 M19 6v12 M22 10v4",meal:"M3 11h18q0 7-7 8h-4q-7-1-7-8z M8 21h8 M8 8c-2-2 2-3 0-5 M14 8c-2-2 2-3 0-5",back:"M15 5l-7 7 7 7",next:"M9 5l7 7-7 7",play:"M6 4l13 8-13 8z",plus:"M4 12h16 M12 4v16",find:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6",up:"M6 15l6-6 6 6",down:"M6 9l6 6 6-6",grip:"M5 8h14 M5 12h14 M5 16h14",remove:"M6 6l12 12 M18 6L6 18",check:"M4 12l5 5 11-11",edit:"M5 15 16 4l4 4L9 19l-5 1z M14 6l4 4",clock:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",scale:"M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M7 8q5-4 10 0l-2 4H9z M12 12l1-3",swap:"M3 8h17l-4-4 M21 16H4l4 4"};
function ic(k){return '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(a,t,c='',extra='')=>'<button type="button" class="'+c+'" data-a="'+a+'" '+extra+'>'+t+'</button>';
const sym=(a,i,label,c='',off=false)=>btn(a,ic(i),c,'aria-label="'+label+'" '+(off?' disabled':''));
const pair=(...items)=>'<div class="pair">'+items.join('')+'</div>';
const line=(a,i,n,m='',end='')=>btn(a,(icons[i]?'<span class="round">'+ic(i)+'</span>':i)+'<div class="grow"><b>'+safe(n)+'</b><small>'+safe(m)+'</small></div>'+end+ic('next'),'line');
const nav=['今日','计划','资料库','回顾'],tabs=['home','plan','lib','stats'];
const groups=['胸部','背部','肩部','手臂','腿部','臀部','核心','有氧'];
const moves=[['平板杠铃卧推','上斜哑铃卧推','龙门架夹胸','蝴蝶机夹胸','器械推胸','双杠臂屈伸'],['引体向上','杠铃划船','高位下拉','坐姿绳索划船','分动下拉'],['哑铃推肩','哑铃侧平举','绳索面拉','反向蝴蝶机'],['绳索下压','哑铃弯举','杠铃弯举','过顶臂屈伸'],['杠铃深蹲','腿举','腿屈伸','坐姿腿弯举'],['杠铃臀推','臀桥','绳索后踢腿','髋外展'],['悬垂举腿','平板支撑','绳索卷腹','仰卧卷腹'],['爬坡走','骑行','慢跑','快走']].flatMap((a,g)=>a.map(n=>({g,n})));
moves.push({g:4,n:'坐姿提踵'},{g:1,n:'背部伸展'},{g:2,n:'哑铃耸肩',unit:'每手 kg'});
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
