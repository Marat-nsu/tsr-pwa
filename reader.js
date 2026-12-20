const sources=[
  {
    "file": "TSR_lecture_one.pdf",
    "pages": 20,
    "hash": "d483e3e441f7796590a3b1084f56146ce82ed8871788e0ba5854370bba918f59"
  },
  {
    "file": "TSS_lecture_two.pdf",
    "pages": 25,
    "hash": "c12069cc4795b9605d93862628d48028756b3dd8328bdc91e9b67523b5aa7f80"
  },
  {
    "file": "TSS_lecture_three.pdf",
    "pages": 20,
    "hash": "90549218f7d12c60a1fd6bb568383085014dc9ab1304422bdd48fc6056a19815"
  },
  {
    "file": "TSS_lecture_four.pdf",
    "pages": 14,
    "hash": "c638e73cadb38b4b407d0cecef26ad01a78eb51e0f7ec6f5b9a60ca35820c8ad"
  },
  {
    "file": "TSS_lecture_five.pdf",
    "pages": 27,
    "hash": "30f56ad55d5d32b30726da1eaee4639983b575ead1d663252ddc499b8f211e60"
  },
  {
    "file": "TSS_lecture_six.pdf",
    "pages": 9,
    "hash": "c4ccd1bae4893537b9267f8f7ac9fa509071f2b27cd6eea7c56094acd34d83ad"
  },
  {
    "file": "TSS_lecture_seven.pdf",
    "pages": 35,
    "hash": "46cf0253faef4f248c0bed86211977a6cef26fd63dfd6792726b02e10e887ec5"
  },
  {
    "file": "TSS_lecture_eight.pdf",
    "pages": 27,
    "hash": "440206f6503b80e333f7a984b13e96ad773b5a994e2c48376f22a12f956fe408"
  },
  {
    "file": "TSS_lecture_nine.pdf",
    "pages": 13,
    "hash": "f6aa66a3ea950dc3f5d7659fb13d5f6b5f5f4844b385061ed22e66bb645b76aa"
  }
]
const pdfCache='mmo-originals-v1'
const pdfKey=i=>new URL('private-pdf/'+sources[i].hash,location.href).href
const lectureTitles=[
 'Математические методы интеллектуального анализа данных',
 '(Квази)линейные методы классификации',
 'Метод опорных векторов',
 'Логические методы классификации',
 'Композиции решающих функций',
 'Нейронные сети',
 'Выборочные функционалы качества классификации',
 'Об оптимальности методов построения решающих функций',
 'Анализ кривой обучения'
]
const filePicker=`<label class="btn light">Выбрать PDF или комплект<input type="file" multiple accept=".pdf,.json,application/pdf,application/json" hidden onchange="addOriginals(this.files)"></label>
<p class="dim">Один раз добавь комплект MMO-lectures.json или исходные PDF с устройства. После этого слайды можно читать без сети. Файлы хранятся на устройстве.</p><p id="fileStatus" role="status"></p>`
function sourceLink(t,from){
 return `<a class="source" href="#slides-${t.i}-${t.page}-${from}">Оригинал · лекция ${t.i+1}, слайд ${t.page} ↗</a>`
}
function library(){
 return back('home','На главную')+`<h1>Оригиналы лекций</h1>
 <p class="hint">В. М. Неделько · «Теория статистических решений». Вопросы и пояснения тренажёра составлены отдельно.</p>
 ${filePicker}
 <div class="list">${course.map((c,i)=>`<a class="row" href="#slides-${i}-${state.positions?.[i]||1}-library"><span class="num">${num(i)}</span><span>${lectureTitles[i]}<small id="source${i}">${sources[i].pages} стр.</small></span><span class="chev">›</span></a>`).join('')}</div>`
}
async function checkLibrary(){
 const cache=await caches.open(pdfCache)
 for(const [i,s] of sources.entries()){
  const yes=await cache.match(pdfKey(i)),node=document.getElementById('source'+i)
  if(node)node.textContent=s.pages+' стр. · '+(yes?'Доступно офлайн':'Добавить PDF')
 }
}
async function addOriginals(files){
 const status=document.getElementById('fileStatus')
 status.textContent='Проверяю файлы…'
 try{
  const cache=await caches.open(pdfCache)
  let count=0,miss=0
  async function storePdf(bytes){
   const digest=await crypto.subtle.digest('SHA-256',bytes)
   const hex=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
   const i=sources.findIndex(s=>s.hash===hex)
   if(i<0){miss++;return}
   await cache.put(pdfKey(i),new Response(bytes,{headers:{'Content-Type':'application/pdf'}}))
   count++
  }
  for(const file of files){
   if(file.name.toLowerCase().endsWith('.json')){
    for(const encoded of JSON.parse(await file.text()))await storePdf(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)))
   }else await storePdf(await file.arrayBuffer())
  }
  if(!status.isConnected)return
  status.textContent='Добавлено лекций · '+count+(miss?' · Не совпало с оригиналами · '+miss:'')
  if(location.hash==='#library')checkLibrary()
  else if(count)render()
 }catch(e){status.textContent='Не удалось сохранить файлы. Проверь комплект и свободное место.'}
}
let activeDoc,activeUrl,activeTask
function closeReader(){
 activeTask?.destroy()
 activeTask=null
 activeDoc=null
 if(activeUrl)URL.revokeObjectURL(activeUrl)
 activeUrl=null
}
function reader(i,page,from){
 const pages=sources[i].pages
 const label=from==='exam'?'Продолжить билет':from.startsWith('topic')?'К вопросу':from==='library'?'Все оригиналы':'К лекции'
 return back(from,label)+`<section id="reader" data-i="${i}" data-p="${Math.min(pages,Math.max(1,page))}" data-from="${from}">
 <div class="tag">Оригинал · Лекция ${i+1}</div><h2>${lectureTitles[i]}</h2>
 <div id="reading" role="status">Открываю PDF…</div>
 <div id="pdfUI" hidden>
 <div id="paper"><canvas aria-label="Слайд лекции"></canvas></div>
 <div class="pager">
 <button class="light" onclick="turnPage(-1)" aria-label="Предыдущий слайд">←</button>
 <select aria-label="Перейти к слайду" onchange="drawSlide(+this.value)">${Array.from({length:pages},(_,k)=>`<option value="${k+1}">Слайд ${k+1} из ${pages}</option>`).join('')}</select>
 <button class="light" onclick="turnPage(1)" aria-label="Следующий слайд">→</button></div>
 <div class="row"><button class="btn light" onclick="zoomSlide(this)">Увеличить</button><a class="btn" target="_blank" rel="noopener" id="fullPDF">Открыть PDF ↗</a></div>
 <div class="list" id="related"></div></div></section>`
}
function zoomSlide(b){
 const paper=document.querySelector('#paper')
 b.textContent=paper.classList.toggle('zoom')?'Уменьшить':'Увеличить'
}
function turnPage(delta){drawSlide(+document.querySelector('#reader').dataset.p+delta)}
async function openPdf(el){
 const i=+el.dataset.i, msg=el.querySelector('#reading')
 try{
  const res=await (await caches.open(pdfCache)).match(pdfKey(i))
  if(!el.isConnected)return
  if(!res?.ok){msg.innerHTML='Нужен файл '+sources[i].file+filePicker;return}
  const blob=await res.blob()
  const lib=await import('./vendor/pdfjs/build/pdf.min.mjs')
  lib.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/build/pdf.worker.min.mjs',location.href).href
  const data=await blob.arrayBuffer()
  if(!el.isConnected)return
  activeUrl=URL.createObjectURL(blob)
  activeTask=lib.getDocument({data,isEvalSupported:false,useWasm:false})
  const doc=await activeTask.promise
  if(!el.isConnected)return
  activeDoc=doc
  await drawSlide(+el.dataset.p)
 }catch(e){
  if(el.isConnected){
   msg.textContent='Не удалось отобразить слайды. '
   if(activeUrl)msg.insertAdjacentHTML('beforeend',`<a class="source" href="${activeUrl}" target="_blank" rel="noopener">Открыть PDF ↗</a>`)
  }
 }
}
async function drawSlide(n){
 const el=document.querySelector('#reader'),doc=activeDoc
 if(!el||!doc||n<1||n>doc.numPages)return
 const i=+el.dataset.i
 el.dataset.p=n
 const page=await doc.getPage(n)
 const canvas=document.createElement('canvas'),v=page.getViewport({scale:1600/page.getViewport({scale:1}).width})
 canvas.width=v.width;canvas.height=v.height
 canvas.setAttribute('aria-label','Лекция '+(i+1)+', слайд '+n)
 await page.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise
 if(!el.isConnected||+el.dataset.p!==n)return
 el.querySelector('#paper').replaceChildren(canvas)
 el.querySelector('#paper').scrollTo(0,0)
 el.querySelector('#pdfUI').hidden=false
 el.querySelector('#reading').textContent=''
 el.querySelector('select').value=n
 const buttons=el.querySelectorAll('.pager button')
 buttons[0].disabled=n===1;buttons[1].disabled=n===doc.numPages
 el.querySelector('#fullPDF').href=activeUrl+'#page='+n
 el.querySelector('#related').innerHTML=topicsFor(i).filter(t=>t.page===n).map(t=>`<a class="row" href="#topic${t.id}">${t.title} →</a>`).join('')
 state.positions??={};state.positions[i]=n;save()
 history.replaceState(null,'','#slides-'+i+'-'+n+'-'+el.dataset.from)
}
