export const titles=['지난 일 말하기','생김새 말하기','길 묻고 답하기','물건 값 묻고 사기','집 안에 있는 것 말하기','하고 싶은 일 말하기']
export const themes=['#126080','#296049','#9f471c','#714272','#815519','#373572']
export const gifts=['분홍 조개','웃는 얼굴 액자','황금 나침반','쇼핑백','작은 집','별빛 병']
export const shelf=[[4.7,15.2],[20.3,14.7],[35.4,14.6],[50.4,14.6],[65.2,14.8],[80.3,14.8]]
// Coordinates are in the original, uncropped lesson artwork.
export const words=[
 [['beach','해변',24,49],['boat','배',29,35],['watermelon','수박',37,51],['sandcastle','모래성',40,43],['umbrella','파라솔',19,24]],
 [['glasses','안경',23,30],['curly hair','곱슬머리',22,22],['straight hair','직모',36,26],['dress','원피스',34,44],['T-shirt','티셔츠',23,44]],
 [['toy store','장난감 가게',44,21],['map','지도',29,46],['street','거리',40,46],['sign','표지판',34,30],['compass','나침반',16,46]],
 [['gloves','장갑',27,45],['cap','모자',42,42],['shopping bag','쇼핑백',37,31],['money','돈',14,47],['shoes','신발',17,33]],
 [['pot','냄비',30,46],['spoon','숟가락',40,52],['table','식탁',18,51],['window','창문',21,18],['flower','꽃',10,37]],
 [['tent','텐트',26,37],['guitar','기타',18,44],['star','별',34,18],['campfire','모닥불',35,46],['telescope','망원경',46,37]]
]
export function activities(n){
 const ep=Math.floor((n-7)/2)+1
 return [
 {name:'영어 탐정 사무소 '+ep+'탄',type:'game',url:'detective/game.html?ep='+ep,desc:['축제 뒤에 사라진 목소리','쉿 박사를 찾아라','조용한 집의 비밀'][ep-1],image:'img/ui/cover_'+ep+'.webp'},
 {name:'그림 속 단어 찾기',type:'hunt',desc:'왼쪽 그림에서 다섯 가지를 찾아 눌러 봐요.'}
 // Append additional {name, type:'link', url, desc, image} pages here.
 ]
}
const props={
 watermelon:'<path fill="#e45046" stroke="#489353" stroke-width="6" d="M3 12Q20 50 37 12Z"/><path stroke="#512" d="M15 16v4m6-3v5m5-6v4"/>',
 money:'<g fill="#f9c23f" stroke="#975416" stroke-width="2"><ellipse cx="15" cy="26" rx="14" ry="6"/><circle cx="25" cy="16" r="12"/><circle cx="25" cy="16" r="8"/></g>',
 shoes:'<g fill="#804627" stroke="#f4ce92"><path d="M5 6v12q30 14 26 0L18 11V6Z"/><path d="M9 17v12q30 14 26 0L22 22v-5Z"/></g>'
}
export function objects(k){
 return words[k].map(([en,,x,y],i)=>`<button aria-label="${en}" class="spot" data-item="${i}" style="left:${x}%;top:${y}%">${props[en]?'<svg viewBox="0 0 40 40">'+props[en]+'</svg>':en==='compass'?'<i class="gift g2"></i>':''}</button>`).join('')
}
export function scenery(k){
 const a=(x,y,c,s='✦',d=0)=>`<i class="decor ${c}" style="left:${x}%;top:${y}%;animation-delay:-${d}s">${s}</i>`
 return [
 a(23,39,'wave','﹏﹏')+a(30,37,'shine')+a(17,18,'shine')+a(11,41,'petal','')+a(29,33,'sail','◢'),
 a(22,29,'shine')+a(40,44,'shine')+a(29,53,'draw','✎')+a(15,20,'paper','◢')+a(34,29,'blink','︶ ︶'),
 a(40,35,'pin','●')+a(43,28,'petal','')+a(38,39,'path','•••••')+a(16,46,'needle','➤'),
 a(30,42,'shine')+a(42,39,'tag','₩')+a(37,28,'handle','∩')+a(13,45,'shine'),
 a(29,45,'steam','∫')+a(32,44,'steam','∫',1)+a(20,22,'dust')+a(24,18,'dust','✦',1)+a(12,17,'curtain',''),
 a(33,14,'meteor','')+a(42,20,'shine')+a(34,46,'fire','')+a(26,38,'fire','')+a(36,45,'steam','✦')+a(39,37,'wave','﹏﹏')
 ][k]
}
