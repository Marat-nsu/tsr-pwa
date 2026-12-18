const all=course.flatMap(c=>c.qs),root=document.querySelector('main'),nav=document.querySelector('nav')
let local=true
function loadState(){try{return localStorage.getItem('tsr1')}catch{local=false}}
let state=JSON.parse(loadState()||'{"marks":{},"read":{}}'),s=state.marks,run=state.run,filter='',cat='',term='',oral=false
const save=()=>{state.run=run;try{localStorage.setItem('tsr1',JSON.stringify(state))}catch{local=false}}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const count=(a,v=1)=>a.filter(q=>s[q.id]===v).length
const bar=(n,t)=>'<div class="track"><div style="width:'+100*n/t+'%"></div></div>'
const button=(txt,fn,cls='')=>'<button class="btn '+cls+'" onclick="'+fn+'">'+txt+'</button>'
const back=(link,txt)=>'<a class="back" href="#'+link+'">← '+txt+'</a>'
const num=i=>'0'+(i+1)
const chart='<svg viewBox="0 0 180 220" aria-hidden="true"><defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#fff" opacity=".14" fill="none"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/><g transform="rotate(32 95 110)"><path d="M95 -30V260" stroke="#fff" stroke-width="2"/><path d="M76 -30V260M114 -30V260" stroke="#fff" stroke-dasharray="4 5" opacity=".55"/>'+Array.from({length:34},(_,i)=>'<circle cx="'+(95+(i%2?1:-1)*(20+i*19%47))+'" cy="'+(22+i*43%175)+'" r="'+(3+i%3)+'" fill="'+(i%2?'#ffaf7c':'#d3f792')+'"/>').join('')+'</g></svg>'
const core=all.filter(q=>q.i<7)
const pool=()=>state.extra?all:core
function setExtra(enabled){state.extra=enabled;save();render(false)}
function home(){
let next=course.slice(0,7).findIndex((c,i)=>!state.read[i]);if(state.last!=null&&!state.read[state.last])next=state.last;if(next<0)next=0
return '<div class="hero">'+chart+'<div class="tag">7 основных + 2 дополнительных</div><h1>Методы<br>машинного<br>обучения</h1><a class="btn" href="#l'+next+'">'+(state.last!=null?'Продолжить':'Начать')+' →</a></div>'+
'<div class="line"><b>Основные темы</b><span>'+count(core)+' из 54</span></div>'+bar(count(core),54)+
'<h2>Лекции</h2><div class="list">'+course.map((c,i)=>(i===7?'</div><h2>Дополнительно</h2><p class="dim">Лекции 8 и 9 можно включить в общую тренировку.</p><div class="list">':'')+'<a class="row" href="#l'+i+'"><span class="num">'+num(i)+'</span><span><b>'+c.name+'</b><small>'+c.sub+'</small><small>'+(state.read[i]?'Прочитано · ':'')+count(c.qs)+' из '+c.qs.length+' верно</small></span><span class="chev">›</span></a>').join('')+'</div><small>По лекциям В. М. Неделько · ИМ СО РАН</small>'
}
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
 const heading=back('home','Все лекции')+`<div class="tag">Лекция ${num(i)} · слайды ${c.pages}</div><h1>${c.name}</h1>`+tabs
 const testsHtml='<div class="row">'+button('Тест · '+c.qs.length,'start('+i+',false)')+button('Устно','start('+i+',true)','light')+'</div>'
 const finish=button(state.read[i]?'✓ Прочитано':'Отметить прочитанным','mark('+i+')','light')+'<a class="btn" href="#'+((i===6||i===8)?'tests':'l'+(i+1))+'">'+((i===6||i===8)?'К общему тесту':'Дальше · '+course[i+1]?.name)+' →</a>'
 if(review)return heading+testsHtml+topics.map(([t,,,,,a],j)=>`<article><h3>${t}</h3><p>${a}</p><button class="jump" onclick="study(${i},${j})">Разобрать пример →</button></article>`).join('')+finish
 const contents=`<details class="contents"><summary>Тема ${n+1} из ${topics.length} · Содержание</summary>${topics.map(([t],j)=>`<button onclick="study(${i},${j})">${j+1}. ${t}</button>`).join('')}</details>`
 const page=`<section class="study"><h2>${title}</h2><p>${idea}</p>
 <div class="example"><b>Пример</b><p>${example}</p><div class="math">${formula}</div></div>
 <p>${why}</p>
 <aside><div class="tag">Ответ на экзамене</div>${answerText}</aside></section>`
 const prev=n?button('← Назад','study('+i+','+(n-1)+')','light'):''
 const forward=last?button('Повторить','review=true;render()'):button('Дальше →','study('+i+','+(n+1)+')')
 return heading+contents+bar(n+1,topics.length)+page+'<div class="row">'+prev+forward+'</div>'+testsHtml+(last?finish:'')
}
function mark(i){state.read[i]=!state.read[i];save();render(false)}
function filtered(){return all.filter(q=>(cat===''||q.i==cat)&&(!filter||(s[q.id]||0)==filter)&&q.q.toLowerCase().includes(term.trim().toLowerCase()))}
function results(){
let a=filtered()
document.querySelector('#results').innerHTML=a.length?'<div class="row">'+button('Тест · '+a.length,'start(-1,false)')+button('Устно','start(-1,true)','light')+'</div><div class="list">'+a.map(q=>'<button onclick="single(\''+q.id+'\')"><span class="question">'+q.q+'</span><small>Лекция '+num(q.i)+' · '+(s[q.id]===1?'Верно':s[q.id]?'Повторить':'Без ответа')+' ›</small></button>').join('')+'</div>':'<p class="center">Нет подходящих вопросов</p>'
}
function bank(){return '<h1>Все вопросы</h1><p class="dim">Нажми на вопрос для устной проверки.</p><input type="search" placeholder="Поиск по вопросам" aria-label="Поиск" oninput="term=this.value;results()"><div class="row"><select aria-label="Лекция" onchange="cat=this.value;results()"><option value="">Все лекции</option>'+course.map((c,i)=>'<option value="'+i+'">'+num(i)+' · '+c.name+'</option>').join('')+'</select><select aria-label="Статус" onchange="filter=this.value;results()"><option value="">Все статусы</option><option value="-1">Ошибки</option><option value="0">Без ответа</option><option value="1">Верно</option></select></div><div id="results"></div>'}
function tests(){let n=count(pool(),-1);return '<h1>Тренировка</h1><label class="row card"><input type="checkbox" style="width:22px;height:22px;margin:0;accent-color:#184e3e" onchange="setExtra(this.checked)" '+(state.extra?'checked':'')+'><span>Включить лекции 8 и 9<br><small>В новых раундах · '+(state.extra?'70 вопросов':'54 вопроса')+'</small></span></label>'+(run&&run.pos<run.ids.length?button('Продолжить · '+(run.pos+1)+' из '+run.ids.length,'goQuiz()','light'):'')+'<div class="card"><h3>Как на экзамене</h3><p>Один случайный вопрос. Ответь одним предложением и сверься с образцом.</p>'+button('Вытянуть вопрос','start(-2,true)')+'</div>'+[['Полный тест',state.extra?'70 вопросов по девяти лекциям':'54 вопроса по семи лекциям',-3],['Быстрый раунд','10 случайных вопросов',-4],['Работа над ошибками',n?'Осталось повторить · '+n:'Ошибок пока нет',-5]].map(([t,d,k])=>'<div class="card"><h3>'+t+'</h3><p class="dim">'+d+'</p>'+(k===-5&&!n?'':'<div class="row">'+button('Тест','start('+k+',false)')+button('Устно','start('+k+',true)','light')+'</div>')+'</div>').join('')}
function start(k,mode){
let a=k>=0?course[k].qs:k===-1?filtered():k===-5?pool().filter(q=>s[q.id]===-1):pool()
begin(shuffle(a).slice(0,k===-2?1:k===-4?10:a.length),mode)
}
function single(id){begin([all.find(q=>q.id===id)],true)}
function begin(a,mode){if(!a.length)return;run={ids:a.map(q=>q.id),mode,pos:0,wrong:[],from:location.hash.slice(1)||'home',order:shuffle([0,1,2])};if(run.from==='quiz')run.from='tests';save();goQuiz()}
function goQuiz(){if(location.hash==='#quiz')render();else location.hash='quiz'}
function answer(j){if(run.pick!=null)return;run.pick=j;let id=run.ids[run.pos];s[id]=j===0?1:-1;if(j)run.wrong.push(id);save();render(false)}
function next(){run.pos++;delete run.pick;delete run.show;run.order=shuffle([0,1,2]);save();render()}
function retry(w){begin((w?run.wrong:run.ids).map(id=>all.find(q=>q.id===id)),run.mode)}
function quiz(){
if(!run)return tests()
let {ids,pos,wrong,mode,pick,from}=run,n=ids.length,head=back(from,'Назад')
if(pos>=n)return head+'<div class="card center"><div class="tag">Раунд завершён</div><h1>'+ (n-wrong.length)+' из '+n+'</h1><p>'+(wrong.length?'Ошибок · '+wrong.length:'Все ответы верны')+'</p></div>'+(wrong.length?button('Повторить ошибки','retry(true)'):'')+button('Ещё один вопрос','start(-2,true)')+button('Пройти заново','retry(false)','light')+'<a href="#tests" class="btn light">К тренировкам</a>'
let q=all.find(q=>q.id===ids[pos]),done=pick!=null
return head+'<div class="line"><b>'+ (mode?'Устный ответ':'Тест')+'</b><span>'+(pos+1)+' / '+n+'</span></div>'+bar(pos+Number(done),n)+'<div class="card"><div class="tag">'+num(q.i)+' · '+course[q.i].name+'</div><h2>'+q.q+'</h2>'+
(mode?(run.show?'<div class="answer good">'+q.a[0]+'</div>'+(done?'':'<div class="row">'+button('Не вспомнил','answer(1)','light')+button('Знаю','answer(0)')+'</div>'):button('Показать ответ','run.show=true;render(false)')):run.order.map((j,i)=>'<button class="choice '+(done?(j===0?'good':pick===j?'bad':''):'')+'" '+(done?'disabled':'onclick="answer('+j+')"')+'><strong>'+('АБВ'[i])+'</strong>'+q.a[j]+'</button>').join(''))+
(done?'<div role="status" class="answer '+(pick?'bad':'good')+'">'+(pick?'Добавлено в ошибки':'Верно')+'</div>'+button(pos===n-1?'Результат':'Дальше →','next()')+'<details><summary>Посмотреть конспект</summary>'+course[q.i].notes.map(([t,,,,,p])=>'<article><b>'+t+'</b><p>'+p+'</p></article>').join('')+'</details>':'')+'</div>'
}
function render(top=true){
let h=location.hash.slice(1)||'home',l=/^l[0-8]$/.test(h)
root.innerHTML='<header><a class="row" href="#home"><img src="192.png" alt="">ММО / Экзамен</a><button aria-label="Об установке" onclick="location.hash=\'help\'">?</button></header>'+(l?lesson(+h[1]):h==='bank'?bank():h==='tests'?tests():h==='quiz'?quiz():h==='help'?back('home','К лекциям')+'<h1>На телефоне</h1><div class="card"><p><b>iPhone</b> · В Safari нажми «Поделиться» → «На экран Домой».</p><p><b>Android</b> · В меню Chrome выбери «Добавить на главный экран» → «Установить».</p><p>Открой приложение с иконки при подключении к сети. Прогресс хранится только в этом браузере или установленном приложении. Учитывается последний ответ на каждый вопрос.</p><p id="offline">Проверяю доступность офлайн…</p></div>':home())
if(!local)root.insertAdjacentHTML('beforeend','<small>Хранилище недоступно. Прогресс сохранится только до закрытия страницы.</small>');if(h==='bank'){root.querySelector('input').value=term;let a=root.querySelectorAll('select');a[0].value=cat;a[1].value=filter;results()}
if(h==='help'&&'caches' in window)caches.match('./index.html').then(r=>{let p=document.querySelector('#offline');if(p)p.textContent=r?'Конспекты и тесты доступны офлайн.':'Офлайн-копия ещё не готова.'})
nav.innerHTML=[['home','Лекции','M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20'],['tests','Тренировка','M14 2L4 14H11L10 22L20 9H13Z'],['bank','Вопросы','M8 5H22M8 12H22M8 19H22M2 5H3M2 12H3M2 19H3']].map(([k,t,d])=>'<a class="'+((l?'home':h==='quiz'?'tests':h)===k?'active':'')+'" href="#'+k+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'+t+'</a>').join('')
if(top)window.scrollTo(0,0)
}
window.onhashchange=()=>{review=false;render()};render()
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
