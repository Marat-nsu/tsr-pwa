const root=document.querySelector('main'),nav=document.querySelector('nav')
let local=true
function loadState(){try{return localStorage.getItem('tsr1')}catch{local=false}}
const state=JSON.parse(loadState()||'{"read":{}}')
let filter='',cat='',term=''
const save=()=>{try{localStorage.setItem('tsr1',JSON.stringify(state))}catch{local=false}}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const bar=(n,t)=>'<div class="track"><div style="width:'+100*n/t+'%"></div></div>'
const button=(txt,fn,cls='')=>'<button class="btn '+cls+'" onclick="'+fn+'">'+txt+'</button>'
const back=(link,txt)=>'<a class="back" href="#'+link+'">← '+txt+'</a>'
const num=i=>'0'+(i+1)
const chart='<svg viewBox="0 0 180 220" aria-hidden="true"><defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#fff" opacity=".14" fill="none"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/><g transform="rotate(32 95 110)"><path d="M95 -30V260" stroke="#fff" stroke-width="2"/><path d="M76 -30V260M114 -30V260" stroke="#fff" stroke-dasharray="4 5" opacity=".55"/>'+Array.from({length:34},(_,i)=>'<circle cx="'+(95+(i%2?1:-1)*(20+i*19%47))+'" cy="'+(22+i*43%175)+'" r="'+(3+i%3)+'" fill="'+(i%2?'#ffaf7c':'#d3f792')+'"/>').join('')+'</g></svg>'
let review=false
function study(i,n){
 state.pages[i]=n
 review=false
 save()
 render()
}
function lesson(i){
 const c=course[i], topics=c.notes
 state.pages??={}
 const n=state.pages[i]||0
 state.last=i
 save()
 const [title,idea,example,formula,why,answerText]=topics[n]
 const last=n===topics.length-1
 const tabs=`<div class="switch">
 <button aria-pressed="${!review}" onclick="study(${i},${n})">Изучить</button>
 <button aria-pressed="${review}" onclick="review=true;render()">Повторить</button>
 </div>`
 const heading=back('oral'+i,'К вопросам')+`<div class="tag">Конспект · пересказ</div><h1>${c.name}</h1><a class="source" href="#slides-${i}-1-l${i}">Читать оригинал →</a>`+tabs
 const testsHtml=`<a class="btn light" href="#oral${i}">Вопросы лекции · ${topicsFor(i).length}</a>`
 const finish=button(state.read[i]?'✓ Прочитано':'Отметить прочитанным','mark('+i+')','light')+'<a class="btn" href="#'+((i===6||i===8)?'tests':'l'+(i+1))+'">'+((i===6||i===8)?'К тренировке':'Дальше · '+course[i+1]?.name)+' →</a>'
 if(review)return heading+testsHtml+topics.map(([t,,,,,a],j)=>`<article><h3>${t}</h3><p>${a}</p><button class="jump" onclick="study(${i},${j})">Разобрать пример →</button></article>`).join('')+finish
 const contents=`<details class="contents"><summary>Тема ${n+1} из ${topics.length} · Содержание</summary>${topics.map(([t],j)=>`<button onclick="study(${i},${j})">${j+1}. ${t}</button>`).join('')}</details>`
 const page=`<section class="study"><h2>${title}</h2><p>${idea}</p>
 <div class="example"><b>Пример</b><p>${example}</p><div class="math">${formula}</div></div>
 <p>${why}</p>
 <aside><div class="tag">Коротко</div>${answerText}</aside></section>`
 const prev=n?button('← Назад','study('+i+','+(n-1)+')','light'):''
 const forward=last?button('Повторить','review=true;render()'):button('Дальше →','study('+i+','+(n+1)+')')
 return heading+contents+bar(n+1,topics.length)+page+'<div class="row">'+prev+forward+'</div>'+testsHtml+(last?finish:'')
}
function mark(i){state.read[i]=!state.read[i];save();render(false)}
function filtered(){
 const q=term.trim().toLowerCase().replaceAll('ё','е')
 return course.flatMap((_,i)=>topicsFor(i)).filter(t=>
  (cat===''||t.i===Number(cat)) &&
  (filter===''||(oralMarks[t.id]||0)===Number(filter)) &&
  (t.title+' '+t.answer).toLowerCase().replaceAll('ё','е').includes(q))
}
function results(){
 const list=filtered()
 document.querySelector('#results').innerHTML=list.length?
  button('Ответить на выбранные · '+list.length,'openRound(filtered())')+
  '<div class="list">'+list.map(t=>`<a class="row" href="#topic${t.id}"><span>${t.title}<small>Лекция ${num(t.i)} · ${topicStatus(t)}</small></span><span class="chev">›</span></a>`).join('')+'</div>':
  '<p class="center">Нет подходящих вопросов</p>'
}
function bank(){
 return `<h1>Все вопросы</h1>
 <input type="search" placeholder="Поиск по вопросам и ответам" aria-label="Поиск" oninput="term=this.value;results()">
 <div class="row">
 <select aria-label="Лекция" onchange="cat=this.value;results()"><option value="">Все лекции</option>
 ${course.map((c,i)=>`<option value="${i}">${num(i)} · ${c.name}</option>`).join('')}</select>
 <select aria-label="Статус" onchange="filter=this.value;results()"><option value="">Все статусы</option>
 <option value="-1">Повторить</option><option value="0">Без ответа</option><option value="1">Рассказал</option></select>
 </div><div id="results"></div>`
}
function tests(){
 const r=state.session, fresh=selected().filter(t=>!oralMarks[t.id])
 return `<h1>Тренировка</h1>
 <p class="hint">По одному вопросу из каждой лекции или короткий раунд в случайном порядке.</p>
 ${r&&!doneRound(r)?'<a class="btn" href="#exam">Продолжить · '+(r.pos+1)+' из '+r.ids.length+'</a>':''}
 ${button('Новый билет · '+(state.coreOnly?7:9)+' вопросов','newRound()')}
 ${oralButtons('Случайные вопросы · 5','openRound(shuffle(selected()).slice(0,5))')}
 ${fresh.length?oralButtons('Без ответа · '+fresh.length,'openRound(shuffle(selected().filter(t=>!oralMarks[t.id])))'):''}
 ${hard().length?oralButtons('Повторить трудные · '+hard().length,'openRound(hard())'):''}
 <label class="pref"><input type="checkbox" ${state.coreOnly?'':'checked'} onchange="state.coreOnly=!this.checked;save();render(false)">Включить лекции 8 и 9</label>
 <h2>По одной лекции</h2><div class="list">${course.map((c,i)=>`<a class="row" href="#oral${i}"><span class="num">${num(i)}</span><span>${c.name}<small>Вопросов · ${topicsFor(i).length}</small></span></a>`).join('')}</div>`
}
function render(top=true){
closeReader()
let h=location.hash.slice(1)||'home',l=/^l[0-8]$/.test(h)
root.innerHTML='<header><a class="row" href="#home"><img src="192.png" alt="">ММО / Экзамен</a><button aria-label="Об установке" onclick="location.hash=\'help\'">?</button></header>'+(l?lesson(+h[1]):h==='bank'?bank():(h==='tests'||h==='quiz')?tests():h==='help'?back('home','К лекциям')+'<h1>На телефоне</h1><div class="card"><p><b>iPhone</b> · В Safari нажми «Поделиться» → «На экран Домой».</p><p><b>Android</b> · В меню Chrome выбери «Добавить на главный экран» → «Установить».</p><p>Открой приложение с иконки при подключении к сети. Прогресс хранится только в этом браузере или установленном приложении. Учитывается последний ответ на каждый вопрос.</p><p id="offline">Проверяю доступность офлайн…</p></div>':oralPage(h))
if(!local)root.insertAdjacentHTML('beforeend','<small>Хранилище недоступно. Прогресс сохранится только до закрытия страницы.</small>');if(h==='bank'){root.querySelector('input').value=term;let a=root.querySelectorAll('select');a[0].value=cat;a[1].value=filter;results()}
if(h==='help'&&'caches' in window)caches.match('./index.html').then(r=>{let p=document.querySelector('#offline');if(p)p.textContent=r?'Конспекты и вопросы доступны офлайн.':'Офлайн-копия ещё не готова.'})
nav.innerHTML=[['home','Главная','M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20'],['library','Слайды','M3 4H21V18H3ZM7 21H17M12 18V21'],['tests','Тренировка','M14 2L4 14H11L10 22L20 9H13Z'],['bank','Вопросы','M8 5H22M8 12H22M8 19H22M2 5H3M2 12H3M2 19H3']].map(([k,t,d])=>'<a class="'+((l||/^(oral|topic|exam)/.test(h)?'home':h==='quiz'?'tests':h.startsWith('slides-')?'library':h)===k?'active':'')+'" href="#'+k+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'+t+'</a>').join('')
if(h==="library")checkLibrary()
if(root.querySelector("#reader"))openPdf(root.querySelector("#reader"))
if(top)window.scrollTo(0,0)
}
window.onhashchange=()=>{review=false;render()};document.addEventListener('DOMContentLoaded',()=>render())
if('serviceWorker' in navigator){
 const sw=navigator.serviceWorker
 if(sw.controller)sw.addEventListener('controllerchange',()=>{
  if(location.hash===''||location.hash==='#home')location.reload()
 },{once:true})
 sw.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden&&navigator.onLine)reg.update().catch(()=>{})
  })
 })
}
