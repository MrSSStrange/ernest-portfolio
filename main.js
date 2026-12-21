'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const icons={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
 file:'<path d="M5 3a1 1 0 0 1 1-1h8l5 5v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM14 2v6h5M9 12h6m-6 4h6"/>',
 github:'<path fill="currentColor" stroke="none" d="M12 .7a11.6 11.6 0 0 0-3.66 22.61c.58.1.79-.25.79-.56v-2.1c-3.22.7-3.9-1.36-3.9-1.36-.53-1.34-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.04 1.78 2.71 1.27 3.38.97.1-.75.4-1.27.74-1.56-2.57-.29-5.28-1.28-5.28-5.73 0-1.27.45-2.3 1.2-3.12-.12-.29-.52-1.47.11-3.07 0 0 .98-.31 3.19 1.19a11 11 0 0 1 5.79 0c2.21-1.5 3.18-1.19 3.18-1.19.64 1.6.24 2.78.12 3.07a4.5 4.5 0 0 1 1.19 3.12c0 4.46-2.71 5.43-5.3 5.72.42.36.79 1.06.79 2.15v3.1c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 play:'<path d="M6 4l13 8-13 8Z" fill="currentColor" stroke="none"/>',
 rotate:'<ellipse cx="12" cy="12" rx="10" ry="4.3" transform="rotate(-27 12 12)"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><path d="M7 6a8 8 0 0 1 11 11M17 18A8 8 0 0 1 6 7"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 menu:'<path d="M2 5h20M2 12h20M2 19h20"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16H3V5a2 2 0 0 1 2-2h11v1"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 panel:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M9 4v16"/>'
};
function icon(key){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">'+icons[key]+'</svg>'}
all('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
const ruText={bot:'Дрон',knot:'3D-узел',
 skip:'Перейти к содержимому', projects:'Проекты',about:'Обо мне',contact:'Контакты',available:'Открыт к предложениям',
 summary:'Создаю ИИ-агентов и инструменты на Python для работы с обращениями, вакансиями и документами.',
 explore:'Смотреть проекты',cv:'Резюме',drag:'Вращайте фигуру',selected:'Мои проекты',aboutme:'Обо мне',
 story:'К автоматизации я пришёл через техподдержку. Когда надоело вручную переносить коды категорий в таблицы, я написал импортёр на Python. Теперь изучаю, как проверять точность ответов ИИ.',
 study:'В 2024 году окончил бакалавриат КНИТУ-КАИ в Казани по направлению «Информационные системы и технологии».',
 tools:'Инструменты',courses:'Сертификаты',talk:'Связаться',pitch:'Рассматриваю предложения по ИИ и автоматизации.',download:'Скачать резюме',back:'Наверх'
};
const translated=all('[data-tr]').map(el=>[el,el.textContent]);
let ru=false;
const t=(en,rus)=>ru?rus:en;
const certs=[
  {
    "id": "webdev",
    "asset": "webdevCertificate",
    "title": "The Complete Full-Stack Web Development Bootcamp",
    "instructor": "Dr. Angela Yu",
    "recipient": "Ernest Muzafarov",
    "date": "4 November 2026",
    "iso_date": "2026-11-04",
    "hours": 62,
    "number": "UC-91b143b5-cbee-4a9f-ba1b-765ce1c23801",
    "verify": "https://www.udemy.com/certificate/UC-91b143b5-cbee-4a9f-ba1b-765ce1c23801/",
    "translation": false
  },
  {
    "id": "javascript",
    "asset": "javascriptCertificate",
    "title": "The Complete JavaScript Course — From Zero to Results!",
    "original_title": "Полный курс по JavaScript - С нуля до результата!",
    "instructor": "Dmitrii Fokeev",
    "recipient": "Ernest Muzafarov",
    "date": "30 June 2026",
    "iso_date": "2026-06-30",
    "hours": 31,
    "number": "UC-af80fc1b-ea59-424d-af7f-3d32b27a0284",
    "verify": "https://www.udemy.com/certificate/UC-af80fc1b-ea59-424d-af7f-3d32b27a0284/",
    "translation": true
  }
];
const cases=[
 {id:'agents',color:'#8ce2f1',tags:['n8n','PostgreSQL','LLMs'],title:['Support AI agents','ИИ-агенты поддержки'],
 text:['Six agents help teams analyze tickets, search the knowledge base, draft replies and review support quality. The project is in development.','Шесть агентов помогают разбирать обращения, искать информацию в базе знаний, готовить ответы и оценивать качество поддержки. Проект в разработке.']},
 {id:'work',color:'#90c6f7',tags:['DeepSeek','Docker','n8n'],title:['Vacancy Scout','Подбор вакансий'],
 text:['A daily workflow filters a job feed and scores vacancies with DeepSeek. In one run, 49 listings became 23 candidates and 4 Telegram alerts.','Сценарий ежедневно фильтрует вакансии и оценивает их через DeepSeek. За один запуск из 49 вакансий фильтр пропустил 23, а в Telegram пришли 4.']},
 {id:'price',color:'#8bddc8',tags:['Python','Excel','JSON'],title:['Price list importer','Импорт прайс-листов'],
 text:['A Python tool matches services to categories and flags ambiguous rows. Preparing one price list went from about two hours to 10–15 minutes.','Скрипт на Python связывает услуги с категориями и отмечает спорные строки. Подготовка одного прайса сократилась примерно с двух часов до 10–15 минут.']},
 {id:'docs',color:'#f4be8a',tags:['Python','Word','JSON'],title:['Document importer','Импорт документов'],
 text:['A converter turns Word documents into structured JSON. A document that took 40–50 minutes to rebuild by hand now takes about 10 minutes.','Конвертер преобразует документы Word в структурированный JSON. Вместо 40–50 минут на ручную сборку документа теперь уходит около 10 минут.']}
];
function visual(id){
 const box=(x,y,w,h,body)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="6" fill="#111c24" stroke="currentColor" stroke-opacity=".52"/>${body}</g>`;
 const line=(d,op=1,width=2)=>`<path d="${d}" stroke="currentColor" opacity="${op}" stroke-width="${width}" stroke-linecap="round" fill="none"/>`;
 const txt=(x,y,s,size=16)=>`<text x="${x}" y="${y}" fill="currentColor" font-family="monospace" font-size="${size}" text-anchor="middle">${s}</text>`;
 const dot=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
 const pulse=(d,i)=>'<path d="'+d+'" pathLength="100" class="pulse" style="--delay:-'+(i*.37)+'s" stroke="currentColor" fill="none" stroke-width="3" stroke-linecap="round"/>';
 const bridge=line('M215 110h130',.55)+pulse('M215 110h130',1);
 let html='';
 if(id==='agents'){
   for(let j=0;j<6;j++){
     let x=j<3?90:470,y=45+j%3*65;
     const wire=`M${x} ${y} C${j<3?214:346} ${y} ${j<3?175:385} 110 280 110`;
     html+=line(wire,.52,1.5)+pulse(wire,j);
     html+=box(x-23,y-21,46,42,txt(23,26,'0'+(j+1),15));
   }
   html+='<circle cx="280" cy="110" r="68" stroke="currentColor" opacity=".24" stroke-dasharray="3 5" fill="#142831"/><circle cx="280" cy="110" r="51" fill="#132b34" stroke="currentColor"/>';
   html+='<g class="inference">';
   for(let i=0;i<8;i++)html+='<g transform="rotate('+45*i+' 280 110)">'+line('M280 83v17',1,5)+'</g>';
    html+='</g>';
 }else if(id==='work'){
   for(let j=0;j<18;j++){const y=37+j*8.6;html+=line(`M46 ${y}C187 ${y} 176 ${110+(y-110)*.38} 274 ${110+(y-110)*.38}`,.31+j%3*.14,1.4)+dot(46,y,2.4)+(j%3===0?pulse(`M46 ${y}C187 ${y} 176 ${110+(y-110)*.38} 274 ${110+(y-110)*.38}`,j):"")}
   for(let j=0;j<4;j++){const y=41+j*46;html+=line(`M280 ${90+j*13} C405 110 365 ${y} 443 ${y}`,.8)+pulse(`M280 ${90+j*13} C405 110 365 ${y} 443 ${y}`,j)+box(439,y-14,73,28,line('M13 11h43M13 18h28',.76))}
   html+=box(239,69,82,82,line('M18 22h46L46 44v14l-10 5V44z'));
 }else if(id==='price'){
   html=bridge+box(64,39,154,142,txt(77,31,'XLSX')+line('M19 48H135M19 68H135M19 88H135M19 108H135M56 48v73M99 48v73',.6)+line('M67 78h21M108 98h15',1,5));
   [0,1,2].forEach((j)=>{html+=box(340,39+j*52,156,38,txt(36,25,'#10'+(1+j))+line('M76 15h62M76 24h37',.65))});
 }else{
   html=bridge+box(85,31,122,158,txt(61,39,'DOCX')+line('M23 62h76M23 76h58M23 90h70M23 110h76v26H23zM23 123h76M50 110v26',.8));
   html+=box(334,39,156,142,txt(78,36,'JSON')+txt(30,97,'{',41)+txt(126,97,'}',41)+line('M55 67h42M55 85h26M55 103h38',.85,4));
 }
 const signals={
  agents:t('Ticket routing','Маршрутизация обращений'),
  work:t('49 listings → 23 matches → 4 alerts','49 вакансий → 23 отобрано → 4 в Telegram'),
  price:t('Matching category IDs','Привязка категорий'),
  docs:t('Extracting document structure','Извлечение структуры документа')
 };
 return `<div class="visual" data-demo="${id}" aria-hidden="true"><div class="dock"></div>
 <svg class="diagram" viewBox="0 0 560 220">${html}</svg>
 <svg class="beam"><path/><line/><circle r="5"/></svg>
 <span class="readout">${signals[id]}</span></div>`;
}
const localized=v=>v[ru?1:0];
function renderCards(){
 $('#cards').innerHTML=cases.map((p,index)=>`<article class="card" id="${p.id}" style="--tint:${p.color}">${visual(p.id)}<div class="cardText"><div class="serial">0${index+1} / 04</div><h3>${localized(p.title)}</h3><p>${localized(p.text)}</p><div class="cardFoot"><div class="stack">${p.tags.map(s=>'<span>'+s+'</span>').join('')}</div><button class="play" data-demo="${p.id}" aria-label="${t('Open demo','Открыть демо')} · ${localized(p.title)}"><i>${icon('play')}</i>${t('Try demo','Демо')}</button></div></div></article>`).join('');
 $('#certs').innerHTML=certs.map(c=>`<button class="cert" data-cert="${c.id}"><img loading="lazy" src="assets/${c.asset}.jpg" alt=""><span>${ru&&c.original_title?c.original_title:c.title}<small>Udemy · ${c.hours} ${t('hours','ч')} · 2026</small></span><i>${icon('panel')}</i></button>`).join('');
}
function menu(open){
 $('.burger').setAttribute('aria-expanded',open);
 $('.burger i').innerHTML=icon(open?'close':'menu');
 $('#nav').classList.toggle('open',open);
}
$('.burger').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.burger'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
$('.tags').innerHTML=$('.tags').textContent.split(' ').map(v=>'<span>'+v+'</span>').join('');
all('[data-layout]').forEach(btn=>btn.onclick=()=>{
 $('#cards').classList.toggle('list',btn.dataset.layout==='list');
 all('[data-layout]').forEach(n=>n.setAttribute('aria-pressed',n===btn));
});

const modal=$('#modal'),inside=$('#inside');
function openModal(title,content){
 $('#modalTitle').textContent=title;
 inside.innerHTML=content;
 modal.showModal();modal.scrollTop=0;$('#close').focus({preventScroll:true});
}
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{
 const b=modal.getBoundingClientRect();
 if(e.target===modal&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)) modal.close();
};
$('#certs').onclick=e=>{
 const b=e.target.closest('[data-cert]');if(!b)return;
 const c=certs.find(x=>x.id===b.dataset.cert);
 openModal(t('Certificate','Сертификат'),`<img alt="${c.title}" src="assets/${c.asset}.jpg"><h3>${ru&&c.original_title?c.original_title:c.title}</h3><p class="modalDesc">Ernest Muzafarov · ${c.instructor} · ${new Date(c.iso_date+'T12:00:00Z').toLocaleDateString(ru?'ru-RU':'en-GB',{dateStyle:'long',timeZone:'UTC'})} · ${c.hours} ${t('hours','ч')}</p><a class="btn primary" href="${c.verify}" target="_blank" rel="noopener">${t('Verify on Udemy','Проверить на Udemy')}</a>`);
};
function demo(p,description,markup,links=''){
 openModal(localized(p.title),`<p class="modalDesc">${description}</p><p class="sample">${t('Interactive example · Sample data','Интерактивный пример · Тестовые данные')}</p><div class="demo">${markup}</div>${links}`);
}
function supportDemo(p){
 const examples=ru?[
  ['Вход в аккаунт','Не могу войти после смены пароля.','Вход и восстановление доступа','Проверьте, не подставляет ли браузер старый пароль. Введите новый пароль вручную. Если ошибка повторится, пришлите её текст без пароля и кода входа.'],
  ['Импорт таблицы','При загрузке прайса пропали цены.','Формат столбцов в прайсе','Проверьте, есть ли заголовок «Цена» и указаны ли суммы числами. Если проблема осталась, пришлите пример строки с вымышленными данными.'],
  ['Выгрузка отчёта','В отчёте за неделю нет части записей.','Фильтры отчёта','Проверьте даты начала и конца периода и сбросьте фильтр по статусу. Если записи не появились, уточните, за какой день они пропали.']
 ]:[
  ['Account access','I can’t log in after changing my password.','Sign-in and account recovery','Your browser may be filling in the previous password. Try typing your new password manually. If that fails, share the error text without any passwords or sign-in codes.'],
  ['Spreadsheet import','Prices are missing after a spreadsheet import.','Price list column formats','Check that the column heading is “Price” and that amounts are stored as numbers. If prices are still missing, could you share a sample row with fictional values?'],
  ['Report export','Some records are missing from the weekly report.','Report filters','Please check the start and end dates and clear the status filter. If records are still missing, which day is affected?']
 ];
 demo(p,t('Choose a ticket to preview a suggested reply. The examples are prewritten. Nothing is sent to a model or a customer.','Выберите обращение и посмотрите пример ответа. Тексты подготовлены заранее. Ничего не отправляется модели или клиенту.'),`<label>${t('Ticket','Обращение')}<select id="ticket">${examples.map((x,i)=>'<option value="'+i+'">'+x[0]+'</option>').join('')}</select></label><p id="question"></p><button id="draft" class="btn primary">${t('Show draft','Показать черновик')}</button><div class="answer" hidden><small id="source"></small><p id="reply"></p></div>`);
 const select=$('#ticket');
 select.onchange=()=>{$('#question').textContent=examples[select.value][1];$('.answer').hidden=true;$('#draft').hidden=false};
 $('#draft').onclick=()=>{
  const ex=examples[select.value];$('#source').textContent=t('Guide · ','Инструкция · ')+ex[2];$('#reply').textContent=ex[3];$('.answer').hidden=false;$('#draft').hidden=true;
 };
 select.onchange();
}
function scoutDemo(p){
 const jobs=[['ML Engineer','Python, LLM APIs',82],['AI Automation Engineer','n8n, REST APIs',64],['Junior AI Engineer','Python, SQL',46],['AI Integration Engineer','API, Docker',33],['Senior ML Engineer','Kubernetes, MLOps',22],['NLP Researcher','PyTorch, CUDA',18]];
 demo(p,t('One run sent 4 alerts from 49 listings. Try a different threshold on six illustrative job scores below. These are sample scores, not an accuracy measure.','За один запуск из 49 вакансий пришло 4 уведомления. Измените порог для шести примеров ниже. Баллы условные и не измеряют точность модели.'),`<label><span>${t('Minimum match score','Минимальный балл')} <b id="score"></b></span><input id="limit" type="range" min="0" max="100" value="30"></label><p id="hits" role="status"></p><div id="jobs"></div>`);
 const input=$('#limit');
 input.oninput=()=>{
  const limit=Number(input.value);
  $('#score').textContent=limit;
  $('#hits').textContent=t('Selected for Telegram · ','Отобрано для Telegram · ')+jobs.filter(x=>x[2]>=limit).length+' / '+jobs.length;
  $('#jobs').innerHTML=jobs.map(([name,skills,score])=>`<div class="line ${score<limit?'muted':''}"><span>${name}<small>${skills}</small></span><strong>${score>=limit?'✓ ':''}${score}</strong></div>`).join('');
 };
 input.oninput();
}
function parseSample(raw,price){
 const lines=raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(!price)return {blocks:lines.map(row=>row.startsWith('# ')?{type:'heading',text:row.slice(2)}:row.includes('|')?{type:'table_row',cells:row.split('|').map(x=>x.trim())}:{type:'text',text:row})};
 const categories=[],services=[],issues=[];
 let category;
 for(const row of lines){
  if(row.startsWith('# ')){
   category={id:101+categories.length,name:row.slice(2).trim()};
   categories.push(category);continue;
  }
  const fields=row.split(';').map(x=>x.trim()),number=fields[1]?.replace(/[\s₽]/g,'').replace(',','.');
  if(!category||!fields[0]||fields.length!==2||!/^\d+(\.\d{1,2})?$/.test(number)||!Number.isFinite(Number(number))){issues.push(row);continue}
  services.push({name:fields[0],category_id:category.id,price:Number(number)});
 }
 return {categories,services,issues};
}
function importDemo(p){
 const price=p.id==='price';
 const sample=price?t('# Consultations\nConsultation; 1200\n# Diagnostics\nECG; 900\nUltrasound; ?','# Консультации\nКонсультация; 1200\n# Диагностика\nЭКГ; 900\nУЗИ; ?'):t('# Visit summary\nFollow-up in two weeks.\nTest | Status\nECG | Scheduled','# Итоги визита\nПовторный приём через две недели.\nИсследование | Статус\nЭКГ | Запланировано');
 const hint=price?t('Start a category with # and a space. Separate service names and prices with a semicolon. Fix the question mark to clear the flagged row.','Для категории введите # и пробел. Отделяйте цену точкой с запятой. Замените вопросительный знак числом, чтобы исправить строку.'):t('Start a heading with # and a space. Use | to separate table cells. Each line becomes a document block.','Начните заголовок с # и пробела. Разделяйте ячейки таблицы символом |. Каждая строка превращается в блок документа.');
 const repo='https://github.com/MrSSStrange/price-list-importer';
 demo(p,hint,`<label>${t('Edit sample text','Измените пример')}<textarea id="raw" rows="5" spellcheck="false" maxlength="1600"></textarea></label><div class="line"><strong>JSON</strong><button id="reset">${t('Reset example','Сбросить пример')}</button></div><pre id="result"></pre>`,price?`<div class="actions"><a class="btn" target="_blank" rel="noopener" href="${repo}">GitHub</a><a href="${repo}/blob/main/eval_report.txt" target="_blank" rel="noopener">${t('Test report','Отчёт о тестах')}</a></div>`:'');
 const raw=$('#raw');
 raw.oninput=()=>$('#result').textContent=JSON.stringify(parseSample(raw.value,price),null,2);
 $('#reset').onclick=()=>{raw.value=sample;raw.oninput()};$('#reset').onclick();
}
$('#cards').onclick=e=>{
 const b=e.target.closest('[data-demo]');if(!b)return;
 const p=cases.find(x=>x.id===b.dataset.demo);
 if(p.id==='agents')supportDemo(p);else if(p.id==='work')scoutDemo(p);else importDemo(p);
};
let copyTimer;
$('#copy').onclick=async()=>{
 clearTimeout(copyTimer);
 try{
  await navigator.clipboard.writeText('mega.ernest13@gmail.com');
  $('#copy i').innerHTML=icon('check');$('#notice').textContent=t('Copied','Скопировано');
 }catch{
  const range=document.createRange();range.selectNodeContents($('.email a'));
  const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
  $('#notice').textContent=t('Email selected. Copy manually.','Адрес выделен. Скопируйте его.');
 }
 copyTimer=setTimeout(()=>{$('#notice').textContent='';$('#copy i').innerHTML=icon('copy')},2400);
};

const canvas=$('.particle canvas'),ctx=canvas.getContext('2d',{alpha:false});
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let paused=motion.matches,shown=true,frame=0,last=0,clock=0,tilt=.06,turn=-.04,drag=null;
let render;
function paint(){
 if($(".particle").hidden)return;
 render??=makeKnot();
 render(ctx,canvas.width,tilt+.18*Math.sin(clock*.38),turn+.37*Math.sin(clock*.29),-.47+.16*Math.sin(clock*.36),.7+clock*.76);
}
function tick(now){
 if(!$('.particle').hidden&&!paused&&shown&&!document.hidden&&!drag){
  if(now-last>39){
   clock+=Math.min(.075,(now-last)/1000);last=now;
   paint();
  }
  frame=requestAnimationFrame(tick);
 }
}
function resume(){
 cancelAnimationFrame(frame);
 last=performance.now();
 if(!$('.particle').hidden&&!paused&&shown&&!document.hidden&&!drag)frame=requestAnimationFrame(tick);
}
function pauseLabel(){
 const label=paused?t('Play animation','Запустить анимацию'):t('Pause animation','Приостановить анимацию');
 $('#pause').setAttribute('aria-label',label);
 $('#pause').title=label;
 document.documentElement.classList.toggle('still',paused);
 document.dispatchEvent(new Event('motionmode'));
 $('#pause i').innerHTML=icon(paused?'play':'pause');
}
$('#pause').onclick=()=>{paused=!paused;pauseLabel();resume()};
motion.addEventListener('change',()=>{paused=motion.matches;pauseLabel();resume()});
canvas.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 drag=[e.clientX,e.clientY,tilt,turn];canvas.setPointerCapture(e.pointerId);resume();
});
let pending=0;
canvas.addEventListener('pointermove',e=>{
 if(!drag||!e.isPrimary)return;
 const scale=5/canvas.clientWidth;
 turn=drag[3]+(e.clientX-drag[0])*scale;
 tilt=drag[2]+(drag[1]-e.clientY)*scale;
 if(!pending)pending=requestAnimationFrame(()=>{paint();pending=0});
});
canvas.addEventListener('lostpointercapture',()=>{drag=null;resume()});
canvas.addEventListener('keydown',e=>{
 const vector={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.16],ArrowDown:[0,-.16]}[e.key];
 if(!vector)return;
 e.preventDefault();turn+=vector[0];tilt+=vector[1];paint();
});
document.addEventListener('visibilitychange',resume);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;resume()}).observe(canvas);
function translate(lang){
 ru=lang==='ru';document.documentElement.lang=lang;
 translated.forEach(([n,en])=>n.textContent=ru?ruText[n.dataset.tr]:en);
 all('[data-lang]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.lang===lang));
 const labels={'#copy':['Copy email','Копировать почту'],'#close':['Close','Закрыть'],'.burger':['Menu','Меню'],'[data-layout="list"]':['List','Список'],'[data-layout="grid"]':['Showcase','Витрина проектов'],'#bot':['Drone. Aim with arrow keys or pointer. Press Space to scan.','Дрон. Поворачивайте камеру стрелками или мышью. Пробел запускает сканирование.'],'.particle canvas':['3D knot. Drag or use arrow keys to rotate.','Вращайте 3D-фигуру мышью или стрелками на клавиатуре.']};
 for(const [selector,values] of Object.entries(labels))$(selector).setAttribute('aria-label',localized(values));
 renderCards();pauseLabel();document.dispatchEvent(new Event('cardsready'));
}
all('[data-lang]').forEach(n=>n.onclick=()=>{
 translate(n.dataset.lang);try{localStorage.setItem('portfolio-language',n.dataset.lang)}catch{}
});
let lang='en';
try{if(localStorage.getItem('portfolio-language')==='ru')lang='ru'}catch{}
translate(lang);
if(['#work','#price','#docs','#agents','#about','#skills','#learning','#contact','#projects'].includes(location.hash))$(location.hash).scrollIntoView({behavior:'instant'});
paint();resume();
