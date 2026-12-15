import {get,set} from '../shared/store.js'
export const prefs={music:16,fx:30,voice:100,quiet:false,reduce:false,hide:false,...get('libraryOptions',{})}
let ctx,bus,music,scene=0,tick=0,playing,serial=0
function note(f,d,delay=0,vol=.12,out=bus){
 if(!ctx||ctx.state!=='running')return
 const a=ctx.currentTime+delay,g=ctx.createGain(),o=ctx.createOscillator()
 if(f) o.frequency.value=f
 const src=f?o:ctx.createBufferSource()
 if(!f){
  const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*d),ctx.sampleRate),v=b.getChannelData(0)
  for(let i=1;i<v.length;i++)v[i]=v[i-1]*.94+(Math.random()-.5)*.15
  src.buffer=b
 }
 g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(vol,a+Math.min(.05,d/3));g.gain.exponentialRampToValueAtTime(.0001,a+d)
 src.connect(g).connect(out);src.start(a);src.stop(a+d)
}
export function levels(){
 set('libraryOptions',prefs)
 if(playing)playing.voice.volume=prefs.voice/100
 if(ctx){
 bus.gain.value=prefs.quiet?0:prefs.fx/(playing?400:100)
 music.gain.setTargetAtTime(prefs.quiet||document.hidden?0:prefs.music/(playing?650:100),ctx.currentTime,.08)
 }
}
export function effect(id){
 if(id==='cash'){note(1319,.32);note(1760,.45,.09)}
 else if(id==='paper'){note(0,.37,0,.65);note(0,.19,.15,.45)}
 else if(id==='win')[523,659,784,1047].forEach((f,i)=>note(f,.7,i*.1))
 else note(740,.11)
}
export function theme(n){scene=n;tick=0}
function ambient(){
 if(document.hidden||prefs.quiet||!prefs.music)return
 let i=tick++
 if(!scene){
 const f=[392,493,587,659,523,440,392,330,349,440,523,587,493,392,330,294][i%16]
 note(f,2,0,.19,music);if(!(i%4))note(f/2,3,0,.2,music)
 }else if(scene===7&&i%4===0)note(0,3.4,0,.85,music)
 else if(scene===8&&i%7===1)for(let j=0;j<4;j++)note(0,.13,j*.14,.37,music)
 else if(scene===9&&i%10===1)[659,523].forEach((f,j)=>note(f,2,j*.5,.17,music))
 else if(scene===11)note(i%2?900:720,.05,0,.08,music)
 else if(scene===12){note(0,.9,0,.32,music);if(i%5===0)for(let j=0;j<3;j++)note(3200,.09,j*.15,.04,music)}
}
function unlock(){
 if(!window.AudioContext)return
 if(!ctx){
 ctx=new AudioContext();bus=ctx.createGain();music=ctx.createGain()
 bus.connect(ctx.destination);music.connect(ctx.destination);levels();ambient();setInterval(ambient,1000)
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,unlock,true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();levels()})
window.addEventListener('pagehide',stop)
export function stop(){
 serial++
 if(!playing)return
 let old=playing;playing=null
 if(old.voice.pause)old.voice.pause()
 else window.speechSynthesis?.cancel()
 old.clear();levels()
}
export function read(text,file,el,done=()=>{},error=()=>{}){
 const again=playing&&playing.el===el
 stop();if(again)return
 const id=serial
 const finish=ok=>{if(serial===id){stop();if(ok)done();else error()}}
 const start=voice=>{
  playing={el,voice,clear(){el.classList.remove('active');el.style.removeProperty('--p')}}
  levels();el.classList.add('active');voice.onended=()=>finish(true)
 }
 const speak=()=>{
  if(id!==serial)return
  if(!window.speechSynthesis){finish(false);return}
  const u=new SpeechSynthesisUtterance(text)
  u.lang='en-US';u.rate=.88;start(u);u.onend=u.onended;u.onerror=()=>finish(false)
  el.style.setProperty('--p','100%')
  speechSynthesis.speak(u)
 }
 if(!file)return speak()
 const audio=new Audio(new URL('../audio/expr/'+file+'.mp3',import.meta.url))
 start(audio)
 function frame(){
  if(id!==serial||playing.voice!==audio)return
  el.style.setProperty('--p',(audio.currentTime/audio.duration*100||0)+'%')
  requestAnimationFrame(frame)
 }
 frame();audio.play().catch(()=>{if(playing?.voice===audio)speak()})
 audio.onerror=()=>{if(id===serial&&playing.voice===audio&&audio.currentTime)finish(false)}
}
