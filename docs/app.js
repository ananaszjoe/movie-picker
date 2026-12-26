const $=s=>document.querySelector(s), dialog=$('dialog'), order=[10,6,9,1,12,14,3,5,4,0,2,7,11,8,13].map(i=>films[i]).concat(films.slice(15))
let saved=new Set(),mine=false,results=[],active,slide=0
try{saved=new Set(JSON.parse(localStorage.reelhouse||'[]'))}catch{}
const genres=[...new Set(order.flatMap(m=>m.genres))].sort()
genres.forEach(g=>genre.add(new Option(g,g)))
const art=(m,type='background')=>'art/'+m.id+type+'.jpg'+(type==='poster'&&['tt0185906','tt3006802'].includes(m.id)?'?v=2':'')
const availability=$('#availability'), formatFilter=$('#formatFilter')
const statusText=m=>m.download?'Download necessary':'Owned'
const icon=(path,stroke='currentColor')=>`<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="${path}"/></svg>`
const badge=m=>`<i class="status ${m.download?'needed':'owned'}" role="img" aria-label="${statusText(m)}" title="${statusText(m)}">${icon(m.download?'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5':'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6')}</i>`
const heart=icon('M12 21 3.8 13C-3 5.5 6.5 0 12 6.4 17.5 0 27 5.5 20.2 13Z')
function updateHeart(){
 const on=saved.has(active.id), b=$('#save')
 b.setAttribute('aria-pressed',String(on))
 b.title=b.ariaLabel=on?'Remove from My List':'Add to My List'
}
const runtime=m=>m.series?(m.minutes?'Series · ~'+m.minutes+' min/ep':'Series'):Math.floor(m.minutes/60)+'h '+m.minutes%60+'m'
const info=m=>`<div class="meta"><span>${m.year}</span> · <span>${runtime(m)}</span> · <a target="_blank" rel="noopener" href="https://www.imdb.com/title/${m.id}/"><b>IMDb</b> ${m.rating}</a>${m.score?`<a target="_blank" rel="noopener" href="https://www.rottentomatoes.com/${m.series?'':'m/'}${m.rt}" aria-label="Rotten Tomatoes ${m.audience?'audience':'critics'} ${m.score}%">${m.audience?'🍿 Audience':'🍅'} ${m.score}%</a>`:''}</div>`
const trailer=m=>`<button class="hot" data-play="${m.id}">▶ &nbsp; Watch trailer${['tt0082045','tt0069697','tt1003052'].includes(m.id)?' (DE)':''}</button>`
const notes=m=>`<div class="notes">${badge(m)}${m.credit?`<span>${m.credit==='Possibly Kinga'?'Possibly recommended by Kinga':'Recommended by '+m.credit}</span>`:''}${m.note?`<span>${m.note}</span>`:''}</div>`
function show(){
 const m=order[slide]
 hero.style.setProperty('--image','url('+art(m)+')')
 feature.innerHTML=`<small>TONIGHT’S SPOTLIGHT</small><h1>${m.title}</h1>${info(m)}<p>${m.plot}</p><div class="actions">${trailer(m)}<button data-id="${m.id}">ⓘ &nbsp; More info</button></div>`
 dots.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===slide))
}
order.slice(0,5).forEach((m,i)=>{
 const b=document.createElement('button');b.ariaLabel='Feature '+m.title;b.onclick=()=>{slide=i;show()};dots.append(b)
})
const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
function shelf(title,items){
 return `<section>${title?`<h2>${title}</h2>`:''}<div class="rail"><button class="prev" aria-label="Scroll left">${icon('M15 4 7 12l8 8','url(#aurora)')}</button><div class="cards">${items.map(m=>`<button class="card" data-id="${m.id}"><img loading="lazy" alt="" src="${art(m,'poster')}"><strong>${m.title}</strong><span>${m.year} · ${m.series?'Series':m.minutes+' min'}</span>${badge(m)}</button>`).join('')}</div><button class="next" aria-label="Scroll right">${icon('M9 4l8 8-8 8','url(#aurora)')}</button></div></section>`
}
function arrows(){
 document.querySelectorAll('.cards').forEach(c=>{
 const update=()=>{c.previousElementSibling.hidden=c.scrollLeft<2;c.nextElementSibling.hidden=c.scrollLeft+c.clientWidth>=c.scrollWidth-2}
 c.onscroll=update;update()
 })
}
function render(){
 const q=clean(query.value.trim()),browse=!availability.value&&!formatFilter.value&&!mine&&!q&&!genre.value&&lengthFilter.value==='999'
 results=order.filter(m=>(!availability.value||availability.value===(m.download?'download':'owned'))&&(!formatFilter.value||formatFilter.value===(m.series?'series':'film'))&&(!mine||saved.has(m.id))&&clean([m.title,m.alias,m.credit,m.note,...m.cast,...m.genres,m.year].join(' ')).includes(q)&&(!genre.value||m.genres.includes(genre.value))&&(lengthFilter.value==='999'||(m.minutes>0&&m.minutes<=+lengthFilter.value)))
 hero.hidden=!browse;home.classList.toggle('on',!mine);list.classList.toggle('on',mine)
 pick.disabled=!results.length
 heading.innerHTML=(mine?'My List':q?'Search results':'Our collection')+' <em>'+results.length+'</em>'
 rows.innerHTML=results.length?shelf('',results):'<p>'+(mine&&!saved.size?'Open a movie and select the heart to save it here.':'No matches. Try another title or filter.')+'</p><button id="reset">Show all movies</button>'
 rows.classList.toggle('grid',!browse)
 if(browse){
  rows.insertAdjacentHTML('beforeend',shelf('Recommended by friends & family',order.filter(m=>m.credit))+shelf('Series',order.filter(m=>m.series)))
 }
 if(browse) for(const g of ['Comedy','Drama','Action','Sci-Fi','Adventure','Horror','Thriller','Fantasy','Mystery','Crime'])rows.insertAdjacentHTML('beforeend',shelf(g,order.filter(m=>m.genres.includes(g))))
 arrows()
}
function reset(flag=false){mine=flag;query.value=availability.value=formatFilter.value=genre.value='';lengthFilter.value='999';render();scrollTo(0,0)}
let rotation
function gallery(m){
 const sources=[art(m),1,2].map(x=>typeof x==='number'?'art/'+m.id+x+'.webp':x)
 return `<div class="gallery">${sources.map((src,i)=>`<img alt="" class="${i?'':'visible'}" src="${src}">`).join('')}</div>`
}
function rotateGallery(){
 const frames=[...detail.querySelectorAll('.gallery img')]
 let current=0
 rotation=setInterval(()=>{
  if(document.hidden)return
  const next=frames.findIndex((img,i)=>i>current&&img.naturalWidth)
  const target=next<0?0:next
  if(!frames[target].naturalWidth||current===target)return
  frames[current].classList.remove('visible')
  frames[target].classList.add('visible')
  current=target
 },4000)
}
function openMovie(m,play=false,random=false){
 clearInterval(rotation)
 active=m
 detail.innerHTML=`${play?`<iframe title="${m.title} trailer" src="https://www.youtube-nocookie.com/embed/${m.video}?autoplay=1" allow="autoplay; fullscreen" allowfullscreen></iframe>`:gallery(m)}
 <article>${random?'<small>YOUR MOVIE NIGHT PICK</small>':''}<h2 id="name">${m.title}</h2>${m.alias||''}${info(m)}${notes(m)}<p>${m.plot}</p><p>${m.genres.join(' · ')}<br>Starring ${m.cast.join(', ')}</p><div class="actions">${play?`<a href="https://www.youtube.com/watch?v=${m.video}" target="_blank" rel="noopener">Open on YouTube ↗</a>`:trailer(m)}<button id="save">${heart}</button>${random&&results.length>1?'<button id="again">Pick again</button>':''}</div></article>`
 updateHeart()
 if(!play)rotateGallery()
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('#close').focus()
}
function choose(){const pool=results.filter(m=>m!==active||results.length===1);if(pool.length)openMovie(pool[Math.floor(Math.random()*pool.length)],false,true)}
pick.onclick=choose;home.onclick=brand.onclick=()=>reset();list.onclick=()=>reset(true)
query.oninput=availability.onchange=formatFilter.onchange=genre.onchange=lengthFilter.onchange=render
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{if(!dialog.open){clearInterval(rotation);detail.replaceChildren()}}
document.onclick=e=>{
 const b=e.target.closest('button')
 if(e.target===dialog&& !detail.contains(e.target))dialog.close()
 if(!b)return
 const id=b.dataset.id||b.dataset.play
 if(id)openMovie(films.find(m=>m.id===id),!!b.dataset.play)
 if(b.id==='again')choose()
 if(b.id==='reset')reset()
 if(b.id==='save'){
 const key=active.id
 if(saved.has(key))saved.delete(key);else saved.add(key)
 try{localStorage.reelhouse=JSON.stringify([...saved])}catch{}
 updateHeart()
 if(mine)render()
 }
 if(b.matches('.prev,.next')){const c=b.parentElement.querySelector('.cards');c.scrollBy({left:c.clientWidth*.85*(b.matches('.next')?1:-1),behavior:'smooth'})}
}
document.onkeydown=e=>{
 if(dialog.open||!e.target.matches('.card')||!e.key.startsWith('Arrow'))return
 e.preventDefault()
 const b=e.target,c=b.parentElement,i=[...c.children].indexOf(b),step=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1
 if(['ArrowRight','ArrowLeft'].includes(e.key))c.children[i+step]?.focus()
 else if(rows.classList.contains('grid'))c.children[i+step*getComputedStyle(c).gridTemplateColumns.split(' ').length]?.focus()
 else{const rails=[...document.querySelectorAll('.cards')],other=rails[rails.indexOf(c)+step];if(other)other.children[Math.min(i,other.children.length-1)].focus();else if(step<0)genre.focus()}
}
window.onresize=arrows;show();render()
