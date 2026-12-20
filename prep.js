(()=>{
const el=k=>document.getElementById(k),form=el('prep'),out=el('tasks');
function makePlan(v){
let steps=['Измерьте площадь травы без построек и дорожек. На плане отметьте клумбы, водоёмы, перепады и границы газона.','Уберите ветки, камни, игрушки и шланги. Подготовьте газон до высоты, указанной в инструкции.','Выберите ровную площадку для станции со свободным подъездом. Проверьте доступ к питанию. Wi-Fi у базы желателен. Для первой настройки иногда достаточно раздать интернет с телефона. Не оставляйте кабель на пути косилки.'],parts=[],notes=[];
if(v.nav==='wire'){steps.push('Измерьте внешний контур и обходы внутренних препятствий. Сравните с длиной провода из комплекта Pion.');parts.push(['Если длины не хватает, уточните совместимость дополнительного кабеля Pion.',12])}
if(['rtk','both'].includes(v.nav)){
steps.push('Найдите точку для антенны с открытым небом. До крепления проверьте сигнал у базы и на дальнем краю газона.');
if(v.trees)notes.push('Проверьте спутниковый сигнал под кронами и у высоких стен. Покажите установщику место предполагаемого крепления антенны.');
if(v.wall)parts.push(['Для монтажа на стене уточните совместимость кронштейна RTK.',3]);
if(v.far&&v.name.startsWith('Genie'))parts.push(['Если штатный провод короток, проверьте удлинитель антенны Genie на 10 м.',4])}
if(['lid','both'].includes(v.nav))steps.push('Посмотрите, видны ли с края газона постоянные ориентиры для LiDAR, например стены или забор.');
if(v.nav==='lid'&&v.area>=10)notes.push('От 10 соток газона установщик рекомендует GPS/RTK или гибрид. Сравните варианты до монтажа.');
if(v.nav==='unknown')notes.push('Сначала подберите модель. От навигации зависит, нужен ли провод по границе или место для RTK.');
if(v.max&&v.area>v.max)notes.push('Площадь травы больше предела выбранной модели. Пересмотрите выбор до установки.');
if(v.name==='M9 Pro'&&v.area>10)notes.push('Сверьте конкретную версию M9 Pro. В каталоге указано 10 соток, на сайте 15.');
if(v.block&&v.z===1)notes.push('Если преграда делит газон на части, укажите число отдельных зон.');if(v.z>1){steps.push(v.nav==='wire'?'Проверьте по инструкции Pion, как соединить участки проводом и возможен ли проезд между ними.':'Нанесите на план все зоны. Задайте переходы в приложении, если доступно, и проверьте путь в обе стороны.');
if(v.block)notes.push('Зоны разделены ступенями или забором. Без проезда робот не сможет самостоятельно обслужить их все.');}
if(v.pine)steps.push('Под соснами соберите шишки. Если есть настройки по зонам, задайте здесь 7 см, а на открытой лужайке, например, 5 см.');
if(v.water)steps.push('Отметьте головки полива и часы работы. Для зоны с утренним поливом запланируйте покос вечером по сухой траве.');
if(v.slope)steps.push('Измерьте уклон в центре и у края. Сверьте оба значения с инструкцией. Отдельно проверьте место разворота.');
if(v.name.startsWith('N8'))steps.push('Если планируете сбор, проверьте повороты с мешком возле кустов, путь к точке выгрузки и способ уборки травы. Для мульчирования площадка выгрузки не нужна.');
if(v.name.startsWith('Genie'))steps.push('До первого запуска Genie укоротите траву до 7 см или ниже.');
steps.push('Убедитесь, что в зоне покоса нет людей и животных. Проверьте пробный проход и убедитесь, что после возврата из дальней точки начинается зарядка.');
return {steps,notes,parts}}
function tag(k,t,parent=out){const a=document.createElement(k);a.textContent=t;parent.append(a);return a}
function build(e){e.preventDefault();const opt=el('machine').selectedOptions[0],v={name:opt.value||'Модель ещё не выбрана',nav:opt.dataset.nav,max:+opt.dataset.max,area:+el('size').value,z:+el('zones').value};for(const i of form.querySelectorAll('input[type=checkbox]'))v[i.id]=i.checked;
const {notes,steps,parts}=makePlan(v);out.replaceChildren();out.hidden=false;
tag('h2',v.name+' · '+v.area+' сот. · зон '+v.z);
for(const n of notes)tag('p',n).className='note caution';
tag('h3','Что подготовить');const stat=tag('b',''),meter=tag('progress','');meter.max=steps.length;meter.setAttribute('aria-label','Выполненные пункты');
const boxes=steps.map(t=>{const l=tag('label','');l.className='tick';const b=tag('input','',l);b.type='checkbox';tag('span',t,l);return b});
const key='anthbot.plan.v1.'+JSON.stringify(v);
function redraw(){meter.value=boxes.filter(b=>b.checked).length;stat.textContent='Готово '+meter.value+' из '+steps.length;try{localStorage.setItem(key,boxes.map(b=>+b.checked).join(''));localStorage.setItem('anthbot.plan',JSON.stringify(v))}catch{}}
let stored='';try{stored=localStorage.getItem(key)||''}catch{}
boxes.forEach((b,i)=>{b.checked=stored[i]==='1';b.onchange=redraw});redraw();
tag('h3','Аксессуары');if(!parts.length)tag('p','По выбранным условиям дополнительных покупок не видно. Сверьте комплект поставки и длину кабелей.');
for(const [t,i] of parts){tag('p',t);tag('a',partsDB[i].title).href=partsDB[i].url}
tag('h3','Что показать установщику');tag('p','Подготовьте план, общий вид газона, место базы и фото самого узкого прохода с рулеткой. Уберите из кадра людей, адреса и номера.');
const btn=tag('button','Распечатать план');btn.onclick=()=>window.print();
if(e.type==='submit'){out.focus({preventScroll:true});out.scrollIntoView()}}
form.oninput=()=>out.hidden=true;form.onsubmit=build;
try{const v=JSON.parse(localStorage.getItem('anthbot.plan'));if(v){el('machine').value=v.nav==='unknown'?'':v.name;el('size').value=v.area;el('zones').value=v.z;for(const b of form.querySelectorAll('input[type=checkbox]'))b.checked=v[b.id];build({preventDefault(){}})}}catch{}
const chosen=new URLSearchParams(location.search).get("model");if(chosen){const option=Array.from(el("machine").options).find(o=>o.value.toLowerCase().replaceAll(" ","-")===chosen);if(option){el("machine").value=option.value;out.hidden=true}}
})();
