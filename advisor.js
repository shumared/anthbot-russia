function answerGuide(text,db){
 const norm=t=>t.toLowerCase().replace(/ё/g,'е').replace(/дж(е|и)н+и/g,'genie').replace(/лидар/g,'lidar').replace(/ртк/g,'rtk').replace(/вай[ -]?фай|wi-fi/g,'wifi').replace(/м\s*([59])/g,'m$1').replace(/н\s*8/g,'n8').replace(/про\b|про(?=\s|$)/g,'pro').replace(/пион/g,'pion');
 const q=norm(text).trim(),code=q.match(/(?:^|[^a-zа-я0-9])[eе]\s*[-–]?\s*(\d{3})(?!\d)/i)||q.match(/^(?:ошибка\s*)?(\d{3})$/);
 const link=(title,answer,url)=>({title,answer,url}),pick=link('Подбор по участку','Укажите площадь именно травы, число зон и доступные часы покоса. От 10 соток установщик рекомендует GPS с RTK или гибрид.','picker.html');
 if(code){const k='E'+code[1];return [db.codes[k]||link(k+' пока нет в справочнике','Сверьте модель и код с дисплеем. Не применяйте инструкции для соседних кодов.','diagnostics.html')]}
 if(/не заряжа|не едет.*баз|не возвращ|не видит баз|застря|не включ|не запуска|не косит|перестал|не подключ|пропад.*(сигнал|gps)|вибрац|гремит/.test(q))return [link('Проверка по симптомам','Остановите косилку. Перед осмотром выключите её по инструкции и дождитесь остановки ножей. В диагностике выберите симптом или укажите код с дисплея.','diagnostics.html')];
 if(/(соедин|переход|проезд|проехать|переех|разделить|разбить).*(зон|газон)|зон.*(соедин|переход)/.test(q))return [link('Переходы между зонами','Создайте зоны на карте, проложите между ними проезжий путь и проверьте возврат с дальней точки. При ступенях или сплошном заборе самостоятельный переезд невозможен. Для Pion сверьтесь с инструкцией по проводу.','prepare.html')];
 if(/^(заряд(ка|ить)|как заряжается|зарядная станция|аккумулятор|время зарядки)[? ]*$/.test(q))return [link('Зарядка и время работы','Робот сам возвращается на станцию. Введите модель, например Genie 800, чтобы увидеть длительность работы и зарядки. Если зарядка не начинается, откройте диагностику.','diagnostics.html')];
 if(/сколько.*зон|лимит.*зон/.test(q))return [link('Количество зон','Проверьте лимит в инструкции своего исполнения и проезд из каждой зоны на станцию.','prepare.html')];
 const compact=q.replace(/[\s-]/g,''),matched=db.models.filter(m=>compact.includes(norm(m.title).replace(/[\s-]/g,''))||q.includes(m.sku));
 if(matched.length&& !/нож|карту|зим|полив|границ|дожд|антенн|ошиб/.test(q))return matched;
 if(/(подобр|выбра|выбор|подойд|сот(ок|ки|ка)|м²)/.test(q))return [pick];
 if(/подготов|установить|подготовка/.test(q))return [link('Подготовка к установке','Отметьте особенности участка для плана работ и проверки аксессуаров.','prepare.html')];
 if(/шишк|автополив|полива/.test(q))return [link('Настройки по зонам','Соберите шишки под соснами. Если модель позволяет, задайте там 7 см, на открытой лужайке 5 см. Зону с утренним поливом косите вечером, когда трава высохнет.','prepare.html')];
 const family=q.match(/m5|m9|n8|genie|pion/);if(family&&/заряд|врем|работ|сколько|площад|высот/.test(q+'' )&&!/зим|нож/.test(q))return db.models.filter(m=>norm(m.title).includes(family[0]));
 const words=t=>[...new Set((norm(t).match(/[a-zа-я0-9]+/g)||[]).filter(w=>w.length>2&&!['как','что','при','или','для','это','мне','можно','робот','робота','косилка','косилку','anthbot','сколько','почему','надо','если','мой','когда'].includes(w)).map(w=>w.slice(0,5)))];
 const keys=words(q);let docs=db.faq.map(d=>({...d,t:words(d.title+' '+(d.tags||'')),a:words(d.answer),score:0}));
 for(let k of keys){let idf=Math.log(1+docs.length/(1+docs.filter(d=>d.t.includes(k)||d.a.includes(k)).length));for(let d of docs)d.score+=idf*(d.t.includes(k)?3:d.a.includes(k)?1:0)}
 const ranked=docs.filter(d=>d.score>4).sort((a,b)=>b.score-a.score);
 if(ranked.length)return ranked.filter(d=>d.score>=ranked[0].score*.65).slice(0,3);
 if(family)return db.models.filter(m=>norm(m.title).includes(family[0]));
 return [link('Нужны подробности','Уточните модель и симптом или введите код ошибки. Если вопрос не решён, напишите в поддержку ANTHBOT Россия.','https://anthbotrussia.ru/support/')];
}
if(typeof module!=='undefined')module.exports=answerGuide;
if(typeof document!=='undefined'){
const form=document.getElementById('prompt'),input=document.getElementById('query'),out=document.getElementById('answer');
function ask(e){e.preventDefault();if(!input.value.trim())return;out.replaceChildren();out.hidden=false;for(const r of answerGuide(input.value,guideDB)){const item=document.createElement('article');item.className='item';out.append(item);for(const [tag,t,href] of [['h3',r.title],['p',r.answer],['a','Подробнее ↗',r.url],['a','Источник ↗',r.source]]){if(tag==='a'&&!href)continue;let n=document.createElement(tag);n.textContent=t;if(href)n.href=href;item.append(n)}}out.focus({preventScroll:true});out.scrollIntoView({block:'nearest'})}
form.onsubmit=ask;for(let b of document.querySelectorAll('#sample button'))b.onclick=()=>{input.value=b.textContent;form.requestSubmit()}
}
