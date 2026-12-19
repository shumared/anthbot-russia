function makeZones(rows){
 const total=rows.reduce((n,r)=>n+r.area,0),blocked=rows.some(r=>r.path==='none'),test=rows.some(r=>r.path==='test'),water=rows.some(r=>r.water),pine=rows.some(r=>r.pine);
 const plots=rows.map((r,i)=>({name:r.name.trim()||'Зона '+(i+1),area:r.area,cut:r.cut,slot:r.water?'Вечером, когда трава высохнет':'В любое сухое время по расписанию',todo:[r.pine?'Соберите шишки до выезда. '+(r.cut<7?'Рассмотрите срез 7 см под соснами.':'Даже при 7 см крупные шишки могут задеть ножи.'):'',r.water?'Не назначайте утренний покос. Если к вечеру трава мокрая, перенесите выезд.':'',r.path==='none'?'Нет проезда от базы. Автопереход невозможен.':r.path==='test'?'Проверьте ширину, перепад высоты и проезд в обе стороны.':'Проверьте возврат на базу.'].filter(Boolean).join(' ')}));
 return {total,blocked,pine,water,plots,params:new URLSearchParams({area:String(total/100),zones:String(rows.length),path:blocked?'none':test?'test':'clear',pine:String(+pine),water:String(+water)})}
}
if(typeof module!=='undefined')module.exports=makeZones;
if(typeof document!=='undefined'){
 const el=id=>document.getElementById(id),list=el('plots'),out=el('summary'),key='anthbot.zones.v1';
 let planText='';
 const controls=()=>Array.from(list.querySelectorAll('fieldset'));
 function rows(){return controls().map(row=>{const get=n=>row.querySelector('[name="'+n+'"]');return {name:get('title').value,area:+get('area').value,path:get('path').value,cut:+get('cut').value,pine:get('pine').checked,water:get('water').checked}})}
 function update(){
  out.hidden=true;const all=controls();all.forEach((r,i)=>{r.querySelector('legend').textContent='Зона '+(i+1);r.querySelector('button').disabled=all.length===1});el('add').disabled=all.length>=30;
  const data=rows(),total=makeZones(data).total;el('sum').textContent='Зон в плане: '+data.length+' · '+total+' м² ('+(total/100).toLocaleString('ru-RU')+' сот.)';
  if(data.length>30||data.some(x=>x.area<0))return;
  try{localStorage.setItem(key,JSON.stringify(data));el('status').textContent='План сохраняется в этом браузере.'}catch{el('status').textContent='Автосохранение недоступно. Скопируйте итоговый план.'}
 }
 function add(r={}){
  const row=el('template').content.firstElementChild.cloneNode(true),get=k=>row.querySelector('[name="'+k+'"]');
  get('title').value=r.name||'';get('area').value=r.area||'';get('cut').value=r.cut||5;get('path').value=r.path||'clear';get('water').checked=!!r.water;get('pine').checked=!!r.pine;
  get('pine').onchange=()=>{if(get('pine').checked)get('cut').value=7;update()};
  row.querySelector('button').onclick=()=>{row.remove();update()};list.append(row);return row
 }
 function load(data){list.replaceChildren();data.forEach(add);update()}
 let saved=[];try{saved=JSON.parse(localStorage.getItem(key))||[]}catch{}
 load(Array.isArray(saved)&&saved.length&&saved.length<=30?saved:[{}]);
 list.oninput=update;el('add').onclick=()=>{const r=add();update();r.querySelector('input').focus()};
 let undo=null;
 function replace(data){undo=rows();load(data);el('undo').hidden=false}
 el('undo').onclick=()=>{if(undo)load(undo);undo=null;el('undo').hidden=true};
 el('fresh').onclick=()=>replace([{}]);
 el('example').onclick=()=>{replace([{name:'Перед домом',area:500},{name:'Под соснами',area:300,cut:7,pine:true,path:'test'},{name:'За дорожкой',area:400,water:true,path:'test'}]);el('form').requestSubmit()};
 function append(tag,text,cls=''){const n=document.createElement(tag);n.textContent=text;n.className=cls;el('content').append(n)}
 el('form').onsubmit=e=>{
  e.preventDefault();const p=makeZones(rows());el('content').replaceChildren();out.hidden=false;
  append('h2','План покоса · '+p.total+' м²');
  if(p.blocked)append('p','Часть газона отделена от базы. Сначала организуйте проезд или подберите решение отдельно для каждой изолированной части.','note caution');
  if(p.total>=1000)append('p','Если один робот обслуживает всю эту площадь, по опыту установщика лучше начать с GPS/RTK или гибрида.','note');
  const sorted=p.plots.slice().sort((a,b)=>Number(a.slot.startsWith('Вечером'))-Number(b.slot.startsWith('Вечером')));
  for(const r of sorted){
   append('h3',r.name+' · '+r.area+' м²');
   append('b','Срез '+r.cut+' см · '+r.slot);
   append('p',r.todo)
  }
  append('p','Задайте переходы между доступными зонами на карте. Оцените время полного круга вместе с зарядками. Лучше уложиться в один день, допустимо в два.','note');
  planText=el('content').innerText;el('pick').href='picker.html#plan-'+p.params.toString();el('pick').hidden=p.blocked;el('copied').textContent='';el('manual').hidden=true;out.focus({preventScroll:true});out.scrollIntoView()
 };
 el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(planText);el('copied').textContent='План скопирован.'}catch{const m=el('manual');m.hidden=false;m.value=planText;m.select();el('copied').textContent='Скопируйте выделенный текст.'}};
 el('print').onclick=()=>window.print()
}
