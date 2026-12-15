import {rows} from './data.js'
import {titles,themes,shelf,gifts,words,activities,objects,scenery} from './books.js'
import {prefs,levels,effect,theme,stop,read} from './sound.js'
import {get,set,isTester,setTester} from '../shared/store.js'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const root=new URL('../',import.meta.url),url=s=>new URL(s,root).href
const main=$('main'),dlg=$('dialog'),ids=[7,8,9,10,11,12]
const progress=get('reading',{})
for(const i of ids)progress[i]??={heard:[],found:[],page:0}
let n,k,p,timer,sem=2,busy=false
try{sem=Number(localStorage.getItem('english5-sem'))===1?1:2}catch{}
const save=()=>set('reading',progress),full=i=>progress[i].heard.length===rows[i].length
const completed=()=>ids.filter(full).length
const motion=()=>!prefs.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches
const notice=t=>{clearTimeout(timer);$('#notice').textContent=t;timer=setTimeout(()=>$('#notice').textContent='',2600)}
const fail=()=>notice('소리를 재생할 수 없어요. 기기의 영어 음성을 확인해 주세요.')
function modal(html){
 stop()
 dlg.innerHTML='<button id="close" aria-label="닫기">×</button>'+html
 if(!dlg.open)dlg.showModal()
 $('#close').onclick=()=>{stop();dlg.close()}
}
dlg.oncancel=stop
function config(){
 modal(`<h2>도서관 설정</h2>`+['배경 음악','효과음','영어 음성'].map((a,i)=>`<label>${a}<input type="range" aria-label="${a}" data-key="${['music','fx','voice'][i]}" value="${prefs[['music','fx','voice'][i]]}"></label>`).join('')+
 ['수업 모드 · 영어 음성만','움직임 줄이기','히로 숨기기'].map((a,i)=>`<label>${a}<input type="checkbox" data-key="${['quiet','reduce','hide'][i]}" ${prefs[['quiet','reduce','hide'][i]]?'checked':''}></label>`).join('')+
 `<label>교사용 · 탐정 게임 테스터 모드<input id="test" type="checkbox" ${isTester()?'checked':''}></label><p>학습 기록은 이 브라우저에 저장돼요.</p>${n?'<button id="reset">이 단원 기록 초기화</button>':''}`)
 $('#test').onchange=e=>setTester(e.target.checked)
 all('[data-key]').forEach(el=>el.oninput=()=>{
 prefs[el.dataset.key]=el.type==='range'?+el.value:el.checked;levels();apply()
 })
 if(n)$('#reset').onclick=()=>{
 if(confirm('이 단원의 듣기와 단어 기록을 지울까요? 탐정 게임 기록은 유지돼요.')){
 progress[n]={heard:[],found:[],page:0};save();dlg.close();render(n)
 }}
}
function apply(){
 document.body.classList.toggle('still',!motion())
 $('.guide').hidden=prefs.hide;$('.guide').title='히로의 영어 듣기'
}
function notebook(){
 modal('<h2>나의 단어장 · '+ids.reduce((v,i)=>v+progress[i].found.length,0)+'/30</h2>'+ids.map(i=>`<h3>Lesson ${i}　${progress[i].found.length===5?'★ 단어 탐험가':progress[i].found.length+'/5'}</h3>`+(progress[i].found.map(j=>`<button data-word="${words[i-7][j][0]}">▷ ${words[i-7][j].slice(0,2).join(' · ')}</button>`).join('')||'그림에서 단어를 찾아보세요.')).join(''))
 all('[data-word]').forEach(b=>b.onclick=()=>read(b.dataset.word,null,b,undefined,fail))
}
function award(){
 modal(`<center><i class="hiro h7"></i><h2>★ English Master ★</h2><p>여섯 권의 책을 모두 들었어요!</p><input id="name" maxlength="18" placeholder="상장에 넣을 이름" aria-label="이름"><button id="png">상장 저장</button></center>`)
 $('#png').onclick=()=>{
 const canvas=document.createElement('canvas');canvas.width=1500;canvas.height=1050
 const c=canvas.getContext('2d');c.fillStyle='#fffae8';c.fillRect(0,0,1500,1050)
 c.strokeStyle='#b98c40';c.lineWidth=5;for(const a of [35,50])c.strokeRect(a,a,1500-2*a,1050-2*a)
 c.textAlign='center'
 function line(t,y,s,color='#21473d'){c.font='bold '+s+'px Georgia, sans-serif';c.fillStyle=color;c.fillText(t,750,y,1250)}
 line('★   ENGLISH   LIBRARY   ★',200,45,'#986b22');line('English Master',355,110)
 line($('#name').value.trim()||'우리 반 영어 탐험가',550,70)
 line('5학년 영어 7~12과 핵심 표현 82개를 모두 들었습니다.',700,40)
 line(new Date().toLocaleDateString('ko-KR')+'    ·    사서 히로',855,35,'#986b22')
 const a=document.createElement('a');a.download='English-Master.png';a.href=canvas.toDataURL();a.click()
 }
}
const lines=[['Welcome to the English Library!','영어 도서관에 온 걸 환영해!'],["Let's read together!",'함께 읽어 보자!'],['Listen carefully!','잘 들어 봐!'],["You're doing great!",'정말 잘하고 있어!'],['Amazing! You did it!', '와, 해냈구나!'],['See you again!', '다음에 또 만나!']]
function guide(i){
 const b=$('#say');b.innerHTML=lines[i][0]+'<small>'+lines[i][1]+'</small>'
 b.onclick=()=>read(lines[i][0],null,b,undefined,fail)
}
function hub(){
 return `<section class="cover" aria-label="5학년 영어 허브">
 <button class="sem" data-sem="1" aria-label="1학기"></button><button class="sem second" data-sem="2" aria-label="2학기"></button>
 <a class="detect" href="${url('detective/index.html')}" aria-label="영어 탐정 사무소 잃어버린 목소리"></a>
 <div class="books">${ids.map((i,j)=>{
 let [x,w]=shelf[j]
 return `<a class="book" style="--x:${x}%;--w:${w}%;background-size:${10000/w}% 260.42%;background-position:${100*x/(100-w)}% 89.29%;--ink:${themes[j]}" href="${url('s2/l'+i+'/index.html')}" data-n="${i}" aria-label="Lesson ${i} ${titles[j]}">${progress[i].heard.length||progress[i].found.length?'<i class="ribbon '+(full(i)?'gold':'')+'">'+(full(i)?'★':'')+'</i>':''}</a>`
 }).join('')}</div>
 <div id="soon"><b>1학기 영어는 준비 중이에요.</b><button>2학기 책장 보기</button></div></section>
 <section class="collection"><b>나의 보물 선반 <small>${completed()} / 6권</small></b>
 ${ids.map((i,j)=>`<button data-gift="${i}" style="--delay:${j*.24}s" class="${full(i)?'earned':''}"><i class="gift g${j}"></i>Lesson ${i}</button>`).join('')}
 ${completed()===6?'<button id="award">★ English Master<br>상장 받기</button>':''}</section>
 <center>${[1,2,3].filter(i=>get('badges',{})[i]).map(i=>'✓ 탐정 '+i+'탄 해결').join('　')}</center>`
}
function semester(s){
 sem=s;try{localStorage.setItem('english5-sem',s)}catch{}
 $('#soon').hidden=s!==1
 $('.books').inert=$('.detect').inert=s===1
 all('.sem').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.sem===s))
}
function bindHub(){
 semester(sem)
 all('.sem').forEach(el=>el.onclick=()=>semester(+el.dataset.sem))
 $('#soon button').onclick=()=>semester(2)
 all('.book').forEach(b=>{
 b.onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();navigate(+b.dataset.n)}
 b.onmouseenter=()=>$('.hiro').style.rotate=(+b.dataset.n-9.5)*3+'deg'
 b.onmouseleave=()=>$('.hiro').style.rotate=''
 })
 all('[data-gift]').forEach(el=>el.onclick=()=>{
 let i=+el.dataset.gift
 modal(`<center><i class="gift g${i-7}"></i><h2>Lesson ${i} · ${gifts[i-7]}</h2><p>${full(i)?'모든 표현을 듣고 모은 보물이에요!':'핵심 표현을 끝까지 들으면 받을 수 있어요.'}</p><button id="visit">${titles[i-7]} · ${progress[i].heard.length}/${rows[i].length}</button></center>`)
 $('#visit').onclick=()=>{dlg.close();semester(2);navigate(i)}
 })
 if($('#award')){
 $('#award').onclick=award
 $('.hiro').className='hiro h7';guide(4);if(!get('masterShown')){set('masterShown',true);main.classList.add('celebrate');effect('win');guide(4)}
 }
}
function lesson(){
 return `<section class="spread"><div class="art" style="background-image:url(${url('img/ui/lesson_'+n+'.webp')})">
 <button id="back" aria-label="영어 허브로 돌아가기"></button>
 <button class="ribbon" aria-label="책갈피로 이동"></button>
 ${scenery(k)}${objects(k)}<div id="page"></div></div></section><div class="mobilePage"></div>
 <nav id="pager"></nav>
 <section class="listen">
 <header><h2>핵심 표현 듣기 <small id="count"></small></h2><button id="resume">책갈피</button><button id="first">처음부터</button><button id="mean">뜻 모두 보기</button></header>
 <div class="grid">${rows[n].map(([file,en,ko],i)=>`<article>
 <button class="play" data-i="${i}" aria-label="${en} 듣기 또는 멈춤"><i></i><span><b>${en}</b></span></button>
 <button class="ko" aria-expanded="false" aria-controls="ko${i}">뜻</button><p hidden id="ko${i}">${ko}</p></article>`).join('')}</div></section>`
}
function drawPage(flip=false){
 const list=activities(n),a=list[p.page]||list[p.page=0],page=$('#page')
 page.className=a.type==='game'?'original':'new'
 page.innerHTML=a.type==='game'?`<a class="game" aria-label="${a.name} 시작하기" href="${url(a.url)}"></a><div class="next">${get('badges',{})[Math.floor(k/2)+1]?'✓ 사건 해결　':''}${list.length>1?'<button>다음 활동　›</button>':''}</div>`:
 `<small>LESSON ${n}　/　ACTIVITY ${p.page+1}</small><h2>${a.name}</h2><p>${a.desc}</p>`+
 (a.type==='hunt'?words[k].map(([w],i)=>`<button data-find="${i}">${p.found.includes(i)?'✓ ':''}${w}</button>`).join(''):`<a href="${url(a.url)}"><img width="140" src="${url(a.image)}" alt="">활동 열기</a>`)
 $('.mobilePage').innerHTML='<strong>Lesson '+n+' · '+titles[k]+'</strong><p>'+rows[n][0][1]+'</p>'+(a.type==='game'?'<a href="'+url(a.url)+'">'+a.name+' 시작하기 →</a>':page.innerHTML)
 if(flip&&motion())page.animate([{transform:'perspective(900px) rotateY(-88deg)',filter:'brightness(.7)'},{transform:'none',filter:'none'}],{duration:450})
 if($('.next button'))$('.next button').textContent='다음 활동 · 단어 찾기 ›';if($('.next button'))$('.next button').onclick=()=>turn(1)
 all('[data-find]').forEach(b=>b.onclick=()=>{const i=+b.dataset.find;hint(i);read(words[k][i][0],null,b,undefined,fail)})
 $('#pager').innerHTML=(list.length>1?`<button id="prev" ${!p.page?'disabled':''} aria-label="이전 활동">‹</button> ${p.page+1} / ${list.length} <button id="next" ${p.page===list.length-1?'disabled':''} aria-label="다음 활동">›</button>`:'')+
 `<b>${a.type==='hunt'?'그림에서 단어를 찾아보세요':a.name}</b><button id="hint">${p.found.length===5?'★ 단어 탐험가':'히로 힌트 · '+p.found.length+'/5'}</button>`
 if($('#prev')){$('#prev').onclick=()=>turn(-1);$('#next').onclick=()=>turn(1)}
 $('#hint').onclick=()=>p.found.length===5?notebook():hint(words[k].findIndex((w,i)=>!p.found.includes(i)))
}
function turn(d){
 if(!activities(n)[p.page+d])return
 stop();effect('paper');p.page+=d;save();drawPage(true)
}
function hint(i){
 const b=all('.spot')[i];b.classList.add('hint')
 setTimeout(()=>b.classList.remove('hint'),2500)
 notice('빛나는 곳을 눌러 봐요 · '+words[k][i][0])
}
function collect(i){
 const [w,ko]=words[k][i]
 if(!p.found.includes(i)){p.found.push(i);save();drawPage();effect(k===3?'cash':'tap')}
 modal(`<center class="${k===3?'receipt':''}"><small>LESSON ${n}　·　${p.found.length}/5</small><h2>${w}</h2><p>${ko}</p><button id="again">▷ 다시 듣기</button><p>${p.found.length===5?'★ 단어 탐험가 배지 획득':'나의 단어장에 저장했어요.'}</p></center>`)
 $('#again').onclick=()=>read(w,null,$('#again'),undefined,fail)
 $('#again').click()
}
function update(){
 $('#count').textContent=p.heard.length+' / '+rows[n].length
 $('.ribbon').classList.toggle('gold',full(n))
 all('.play').forEach((b,i)=>b.classList.toggle('heard',p.heard.includes(i)))
}
function bindLesson(){
 $('#back').onclick=()=>navigate(0)
 drawPage();update()
 let touch
 let swipe=false;$('.spread').addEventListener('click',e=>{if(swipe){e.preventDefault();e.stopPropagation()}},true);$('.spread').ontouchstart=e=>touch=e.touches[0]
 $('.spread').ontouchend=e=>{
 const t=e.changedTouches[0],dx=t.clientX-touch.clientX
 if(Math.abs(dx)>Math.max(55,Math.abs(t.clientY-touch.clientY)*1.5)){swipe=true;turn(dx<0?1:-1);setTimeout(()=>swipe=false,300)}
 }
 all('.spot').forEach((b,i)=>b.onclick=()=>collect(i))
 all('.play').forEach((b,i)=>b.onclick=()=>{
 const [file,en]=rows[n][i];p.last=i;save();guide(2);if(!prefs.voice){notice('설정에서 영어 음성 크기를 올려 주세요.');return}
 read(en,file,b,()=>{
 const fresh=!p.heard.includes(i)
 if(fresh)p.heard.push(i)
 save();update();guide(full(n)?4:3)
 if(full(n)&&fresh){$('.hiro').className='hiro h7';
 effect('win');modal(`<center><i class="gift g${k}"></i><h2>${gifts[k]} 획득!</h2><p>${completed()===6?'여섯 권 완주! 책장에서 상장을 받아요.':'책장에 보물이 놓였어요.'}</p><button id="home">책장으로</button></center>`)
 $('#home').onclick=()=>{dlg.close();navigate(0)}
 }
 },fail)
 })
 function show(b,on){
 b.nextElementSibling.hidden=!on;b.setAttribute('aria-expanded',on);b.textContent=on?'접기':'뜻'
 $('#mean').textContent=$('.ko[aria-expanded=false]')?'뜻 모두 보기':'뜻 모두 접기'
 }
 all('.ko').forEach(b=>b.onclick=()=>show(b,b.nextElementSibling.hidden))
 $('#mean').onclick=()=>{let on=!!$('.ko[aria-expanded=false]');all('.ko').forEach(b=>show(b,on))}
 function move(i){
 const b=all('.play')[i];b.focus({preventScroll:true});b.scrollIntoView({block:'center',behavior:motion()?'smooth':'instant'})
 }
 $('#resume').onclick=$('.ribbon').onclick=()=>move(p.last||0)
 $('#first').onclick=()=>{stop();p.last=p.page=0;save();drawPage();move(0)}
}
function render(i){
 stop();theme(i);n=i;k=n-7;p=progress[n]
 document.title=n?'Lesson '+i+' · '+titles[k]:'5학년 영어 허브'
 main.className=n?'lesson':'hub'
 main.style.setProperty('--ink',themes[k]||'#244c3a')
 main.innerHTML=`<header class="bar"><div class="guide"><i class="hiro h${i?k+1:0}"></i><button id="say"></button></div>
 <button id="notes">단어장</button><button id="settings">설정</button></header><h1>${document.title}</h1>`+(n?lesson():hub())
 $('#settings').onclick=config;$('#notes').onclick=notebook;guide(n?1:0);apply()
 if(n)bindLesson();else bindHub()
}
history.scrollRestoration='manual'
const route=()=>Number(location.pathname.match(/\/s2\/l(7|8|9|10|11|12)\//)?.[1]||0)
let shelfY=history.state?.shelfY||0
async function navigate(i,pop=false){
 if(busy||i===n)return
 if(!i&&!pop&&history.state?.fromHub){history.back();return}
 busy=true;stop();dlg.close()
 const opening=!!i,book=i||n
 if(opening)shelfY=scrollY
 if(!pop){
 if(opening)history.replaceState({shelfY},'')
 history.pushState({fromHub:opening,shelfY},'',url(i?'s2/l'+i+'/index.html':'index.html'))
 }
 const img=new Image();img.src=url('img/ui/'+(i?'lesson_'+i:'hub_cover')+'.webp')
 if(opening)semester(2);else sem=2
 const pick=()=>$('[data-n="'+book+'"]')
 const src=opening?pick():null
 const rect=src?.getBoundingClientRect()
 const fly=document.createElement('div')
 fly.className='fly';fly.innerHTML='<div class="volume"><div class="lid"></div></div>'
 document.body.append(fly)
 try{
 main.inert=true
 if(motion()){
 effect('paper')
 await Promise.all([fly.animate([{opacity:0},{opacity:1}],180).finished,Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,400))])])
 }
 render(i);scrollTo(0,opening?0:shelfY)
 if(!opening){semester(2);if(completed()!==6)guide(5)}
 const b=src||pick(),r=rect||b.getBoundingClientRect(),vol=$('.volume'),lid=$('.lid')
 if(motion()){
 lid.style.cssText=b.style.cssText
 const w=Math.min(innerWidth*.35,innerHeight*.49,425),h=w*1.42
 const origin={left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'}
 const mid={left:(innerWidth-w)/2+'px',top:(innerHeight-h)/2+'px',width:w+'px',height:h+'px'}
 const opt={duration:1010,direction:opening?'normal':'reverse',fill:'both',easing:'ease-in-out'}
 vol.animate([origin,{...mid,offset:.45},{...mid,left:innerWidth/2+'px'}],opt)
 lid.animate([{transform:'rotateY(0)'},{transform:'rotateY(0)',offset:.45},{transform:'rotateY(-176deg)'}],opt)
 await fly.animate([{opacity:1},{opacity:1,offset:.74},{opacity:0}],opt).finished
 }
 main.inert=false;if(!opening)b.focus({preventScroll:true})
 }finally{fly.remove();main.inert=false;busy=false;if(route()!==n)navigate(route(),true)}
}
window.onpopstate=()=>navigate(route(),true)
window.onpageshow=e=>{if(e.persisted)render(route())}
render(route())

