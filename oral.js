const topicsFor = i => tickets.filter(t=>t.i===i).sort((a,b)=>parseInt(a.slides)-parseInt(b.slides))
const oralMarks = state.oralMarks ??= {}
const selected = () => tickets.filter(t=>!state.coreOnly || t.i<7)
const hard = () => selected().filter(t=>oralMarks[t.id]===-1)
const mastered = list => list.filter(t=>oralMarks[t.id]===1).length
const doneRound = r => r.pos===r.ids.length
const topicStatus = t => ({1:'Рассказал','-1':'Повторить'})[oralMarks[t.id]] || 'Без ответа'
const oralButtons = (text,action) => button(text,action,'light')
function dashboard(){
 const list=selected(), r=state.session, n=state.coreOnly?7:9
 const resume=r&&!doneRound(r)
 return `<section class="hero">${chart}<div class="tag">ММО · Устный экзамен</div>
 <h1>Вопросы<br>по лекциям</h1>
 <button class="btn" onclick="${resume?'location.hash=\'exam\'':'newRound()'}">${resume?'Продолжить · '+(r.pos+1)+' из '+r.ids.length:'Пробный экзамен'} →</button></section>
 <div class="line"><b>Могу объяснить</b><span>${mastered(list)} из ${list.length}</span></div>
 ${bar(mastered(list),list.length)}
 <p class="hint">В билете по вопросу из каждой лекции. Ответь вслух парой предложений и сверься с образцом.</p>
 <label class="pref"><input type="checkbox" ${state.coreOnly?'':'checked'} onchange="state.coreOnly=!this.checked;save();render(false)">Включить лекции 8 и 9 в новые билеты</label>
 ${resume?oralButtons('Новый билет · '+n+' вопросов','newRound()'):''}
 ${hard().length?oralButtons('Повторить трудные · '+hard().length,'openRound(hard())'):''}
 <a class="source" href="#library">Читать оригиналы лекций →</a>
 <h2>Вопросы по темам</h2>
 <div class="list">${course.map((c,i)=>{
  const a=topicsFor(i)
  return `<a class="row" href="#oral${i}"><span class="num">${num(i)}</span><span><b>${c.name}</b><small>${mastered(a)} из ${a.length} · Устно${i>6?' · Дополнительно':''}</small></span><span class="chev">›</span></a>`
 }).join('')}</div>
 <p class="dim">По слайдам В. М. Неделько. Вопросы составлены для тренировки, формулировки на экзамене могут отличаться.</p>`
}
function oralLecture(i){
 const a=topicsFor(i)
 return back('home','Все лекции')+`<div class="tag">Лекция ${num(i)}</div><h1>${course[i].name}</h1>
 <a class="source" href="#slides-${i}-${state.positions?.[i]||1}-oral${i}">Читать оригинал · ${sources[i].pages} стр. →</a>
 ${button('Ответить на все · '+a.length,'openRound(topicsFor('+i+'))')}
 ${oralButtons('Случайные вопросы · 5','openRound(shuffle(topicsFor('+i+')).slice(0,5))')}
 <div class="list">${a.map(t=>`<a class="row" href="#topic${t.id}"><span class="num">${a.indexOf(t)+1}</span><span><b>${t.title}</b><small>${topicStatus(t)} · К теме · стр. ${t.slides}</small></span><span class="chev">›</span></a>`).join('')}</div>
 <a class="btn light" href="#l${i}">Краткий пересказ →</a>`
}
function pickTicket(){
 return course.slice(0,state.coreOnly?7:9).map((_,i)=>{
  const a=topicsFor(i)
  for(const grade of [undefined,-1,1]){
   const choices=a.filter(t=>oralMarks[t.id]===grade)
   if(choices.length)return shuffle(choices)[0]
  }
 })
}
function newRound(){openRound(pickTicket())}
function openRound(list){
 if(!list.length)return
 const prev=state.session
 if(prev&&!doneRound(prev)&&!confirm('Заменить текущий билет? Выставленные оценки сохранятся.'))return
 state.session={ids:list.map(t=>t.id),pos:0,repeat:[],step:0}
 save()
 if(location.hash==='#exam')render()
 else location.hash='exam'
}
function reveal(){
 state.session.step=1
 save()
 render(false)
 document.querySelector('#grade')?.scrollIntoView({block:'nearest'})
}
function gradeTopic(value){
 const r=state.session,id=r.ids[r.pos]
 if(!r.step||id==null)return
 oralMarks[id]=value
 if(value===-1)r.repeat.push(id)
 r.pos++
 r.step=0
 save()
 render()
}
function outline(t){
 return '<ol class="outline">'+t.points.map(p=>'<li>'+p+'</li>').join('')+'</ol>'
}
function proof(t){
 return '<div class="proof">'+t.proof.split('$').map((p,i)=>i%2?
 '<div class="equation">'+katex.renderToString(p,{output:'mathml',displayMode:true,strict:'ignore'})+'</div>':
 (p?'<p>'+p+'</p>':'')).join('')+experiment(t.id)+'</div>'
}
function guide(t){
 const list=topicsFor(t.i),next=list[list.indexOf(t)+1]
 return back('oral'+t.i,course[t.i].name)+`<div class="tag">К теме · стр. ${t.slides}</div>
 <h1 class="prompt">${t.title}</h1>
 ${button('Попробовать ответить','openRound([tickets['+t.id+']])','light')}
 ${sample(t)}
 ${sourceLink(t,"topic"+t.id)}
 ${t.points?`<details class="card"><summary>Пояснение тренажёра</summary>${outline(t)}${proof(t)}
 <h3>${t.ask}</h3><p>${t.reply}</p></details>`:''}
 <a class="btn" href="${next?'#topic'+next.id:'#oral'+t.i}">${next?'Следующий вопрос':'К вопросам лекции'} →</a>`
}
function exam(){
 if(!state.session){state.session={ids:pickTicket().map(t=>t.id),pos:0,repeat:[],step:0};save()}
 const r=state.session,n=r.ids.length
 if(doneRound(r))return back('home','Все лекции')+`<div class="tag">Билет завершён</div>
 <h1>Рассказал ${n-r.repeat.length} из ${n}</h1>
 ${r.repeat.length?button('Повторить трудные вопросы · '+r.repeat.length,'openRound(state.session.repeat.map(id=>tickets[id]))'):''}
 <div class="list">${r.ids.map(id=>`<a class="row" href="#topic${id}"><span>${tickets[id].title}<small>${r.repeat.includes(id)?'Повторить':'Рассказал'} · Открыть ответ</small></span></a>`).join('')}</div>${button('Новый билет','newRound()')}`
 const t=tickets[r.ids[r.pos]]
 return back('home','Сохранить и выйти')+`<div class="line"><b>${course[t.i].name}</b><small>${r.pos+1} / ${n}</small></div>
 ${bar(r.pos+1,n)}
 <h1 class="prompt">${t.title}</h1>
 ${!r.step?'<p class="hint">Ответь вслух в одном-двух предложениях.</p>'+button('Сверить ответ','reveal()'):
 sample(t)+'<div class="row" id="grade">'+oralButtons('Повторить','gradeTopic(-1)')+button('Рассказал','gradeTopic(1)')+'</div>'}
 ${sourceLink(t,'exam')}`
}
function sample(t){
 return `<section class="follow"><div class="tag">Вариант ответа</div><p>${t.answer}</p></section>`
}

// Parameters vary only within the worked examples above.
const labs={
 1:['Радиус окна',0,5,0.5,1.5,h=>{
  const a=+(h>=1),b=+(h>=2)+ +(h>=4)
  return [a,b,2,'A','B',!a?'Окно пусто':a===b?'Ничья':a>b?'Побеждает A':'Побеждает B']
 }],
 3:['Длина лепестка, см',1,9,0.5,5,x=>[Math.abs(x-3),Math.abs(x-7),6,'До 3','До 7',x===5?'Оба центра равноудалены':x<5?'Ближе первый центр':'Ближе второй центр']],
 6:['Порог между 3 и 7',3,7,0.1,5,x=>[x-3,7-x,4,'Слева','Справа','Запас до ближайшего объекта '+fmt(Math.min(x-3,7-x))]],
 10:['Независимые проверки',1,200,1,100,n=>{
  const risk=100*(1-0.99**n)
  return [risk,100-risk,100,'Есть ложная, %','Ни одной, %','При уровне 1% на проверку']
 }],
 12:['Ошибок из десяти',1,5,1,2,k=>[0.5/k,0.5/(10-k),0.5,'Вес ошибки','Вес верного','Вес голоса α ≈ '+fmt(0.5*Math.log((10-k)/k))]],
 17:['Шаг обучения',0,0.6,0.05,0.1,h=>[8,0.5*(4-16*h)**2,16,'До шага','После','Новый вес '+fmt(1+8*h)+'. Сравни потери при шагах 0,25 и 0,6.']],
 20:['Размер выборки',1,100,1,10,n=>{
  const p=100*(1-1/n)**n
  return [p,100-p,100,'Пропуск, %','Попадание, %','Вероятность для одного объекта']
 }],
 22:['Ложных тревог при 8 найденных',0,24,1,4,n=>[800/(8+n),80,100,'Precision, %','Recall, %','Всего 10 спам-писем. Полнота постоянна.']],
 25:['Число соседей',1,12,1,4,k=>[12,12/k,12,'Один сосед','Среднее','Сравниваем только дисперсию шума.']]
}
function fmt(n){return +n.toFixed(3)}
function plot(id,x){
 const [a,b,max,left,right,note]=labs[id][5](x)
 if(id===6){
  const center=32+54*(x-3),radius=54*Math.min(a,b)
  return `<svg viewBox="0 0 280 96" role="img" aria-label="Граница ${x}, ширина полосы ${fmt(2*radius/54)}">
   <rect x="${center-radius}" y="10" width="${2*radius}" height="60" rx="4" fill="#bdd8ad"/>
   <path d="M12 40H268" stroke="#607667"/>
   <path d="M${center} 6v68" stroke="#15382e" stroke-width="2" stroke-dasharray="4 3"/>
   <circle cx="32" cy="40" r="7" fill="#285890"/><circle cx="248" cy="40" r="7" fill="#c25424"/>
   <g text-anchor="middle" fill="#15382e"><text x="32" y="90">A · 3</text><text x="248" y="90">B · 7</text></g>
  </svg><p>${note}. Ширина полосы ${fmt(2*radius/54)}.</p>
  <p>Пунктир — граница. Зелёная полоса растёт в обе стороны до ближайшей точки. Попробуй сделать её как можно шире.</p>`
 }
 return [[a,left],[b,right]].map(([v,label])=>`<div class="line"><small>${label}</small><b>${fmt(v)}</b></div><div class="track"><div style="width:${100*v/max}%"></div></div>`).join('')+'<p>'+note+'</p>'
}
function experiment(id){
 if(!labs[id])return ''
 const [label,min,max,step,v]=labs[id]
 return `<div class="lab"><label>${label} · <output>${v}</output>
 <input type="range" min="${min}" max="${max}" step="${step}" value="${v}" oninput="this.previousElementSibling.value=this.value;this.parentElement.nextElementSibling.innerHTML=plot(${id},+this.value)"></label><div>${plot(id,v)}</div></div>`
}
function oralPage(h){
 if(h==='library')return library()
 const match=/^slides-([0-8])-(\d+)-(library|exam|topic\d+|oral[0-8]|l[0-8])$/.exec(h)
 if(match)return reader(+match[1],+match[2],match[3])
 if(h==='exam')return exam()
 if(/^oral[0-8]$/.test(h))return oralLecture(+h.slice(4))
 if(/^topic\d+$/.test(h)&&tickets[+h.slice(5)])return guide(tickets[+h.slice(5)])
 return dashboard()
}
