// 2탄 쉿 박사를 쫓아라 (Lesson 9 길 묻고 답하기 · Lesson 10 물건 사기)
// 숫자 = 음성 대본 시트 '2편 대본'의 번호
const bg = (img, emoji, label, tone) => ({ img, emoji, label, tone });

const LEO_MAP = `<svg class="mapfig" viewBox="0 0 300 200">
  <rect width="300" height="200" rx="16" fill="#d7ecc9"/>
  <rect x="170" y="90" width="20" height="110" fill="#f3efe4"/><rect x="0" y="90" width="300" height="20" fill="#f3efe4"/>
  <g font-size="12" font-weight="700" text-anchor="middle" fill="#333">
    <rect x="15" y="30" width="60" height="50" rx="8" fill="#fff"/><text x="45" y="58" font-size="22">🏪</text><text x="45" y="74">market</text>
    <rect x="85" y="30" width="60" height="50" rx="8" fill="#fff8d6" stroke="#e0a800" stroke-width="2" stroke-dasharray="4 3"/><text x="115" y="64" font-size="24">①</text>
    <rect x="215" y="30" width="60" height="50" rx="8" fill="#fff8d6" stroke="#e0a800" stroke-width="2" stroke-dasharray="4 3"/><text x="245" y="64" font-size="24">②</text>
    <rect x="85" y="120" width="60" height="50" rx="8" fill="#fff8d6" stroke="#e0a800" stroke-width="2" stroke-dasharray="4 3"/><text x="115" y="154" font-size="24">③</text>
    <text x="180" y="188" font-size="20">⛲</text><text x="215" y="190">fountain (나)</text>
  </g></svg>`;

const RECEIPT_IMG = `<img class="kp-pic" src="../img/item/receipt.webp" alt="영수증">`;
const RECEIPT_OLD = `<div class="receipt"><div><b>Mr. Lee's Store</b><span>RECEIPT</span></div><hr>
  <div><span>socks 🧦</span><span class="blot">????</span></div><div><span>pants 👖</span><span class="blot">????</span></div><div><span>jacket 🧥</span><span class="blot">????</span></div><hr>
  <div><b>TOTAL</b><b>? ? ? ? ? won</b></div></div>`;

export default {
  no: 2, title: '쉿 박사를 쫓아라', sub: 'Lesson 9 길 묻고 답하기 · Lesson 10 물건 값 묻고 사기',
  cover: bg('ui/title_ep2', '🧭', '2탄 표지', 'day'),
  prologue: [
    { bg: bg('bg/ep2_fountain', '🗺️', '분수대 광장', 'day'), lines: [1, 2, 3, 4, 5], pick: 'level' },
  ],
  map: { title: '에코 타운 거리', bg: bg('bg/ep1_town', '🏘️', '에코 타운 지도', 'sea') },
  clues: {
    fullmap: { name: '완성된 지도', emoji: '🗺️', img: 'item/map_piece', text: '장난감 가게는 시장 옆, 신발 가게는 장난감 가게 옆, 야구장은 직진해서 오른쪽!' },
    tip: { name: 'Jake의 목격담', emoji: '🚴', img: 'char/jake', text: '"I saw Dr. Shush yesterday. He went to the clothes shop."' },
    disguise: { name: '변장 몽타주', emoji: '🕶️', img: 'item/sunglasses', text: "Now he's wearing sunglasses and a cap. 장갑도 샀어요." },
    note: { name: '배달 쪽지', emoji: '📦', img: 'item/delivery', text: '금고 속 배달 쪽지. 주소 칸이 비어 있어요. Jake의 녹음이 붙어 있어요.' },
    house: { name: '회색 집', emoji: '🏚️', img: 'bg/ep2_end', text: '신발 가게 옆 회색 집. 문에 "Quiet, please." 팻말이 걸려 있어요.' },
  },
  rooms: [
    { id: 'fountain', name: '분수대', emoji: '⛲', pin: [16, 66], bg: bg('bg/ep2_fountain', '⛲', '분수대 광장', 'day'), npc: 'leo',
      intro: [6], replay: [7, 8, 9, 11],
      hints: ['Leo의 말을 🔁 다시 듣기로 들어요. next to = ~ 옆에'],
      steps: [
        { type: 'speak', title: '길 묻기', say: ['Excuse me. Where is the toy store?', 'Where is the toy store?'], ko: '실례합니다. 장난감 가게는 어디에 있나요?', situ: 'Leo에게 공손하게 장난감 가게가 어디 있는지 물어봐요.', hint: '"Excuse me. Where is the toy store?"', after: [7, 8, 9] },
        { type: 'match', title: '지도 조각 맞추기', before: [10], q: 'Leo의 말을 듣고 지도의 빈칸 번호와 장소 이름을 이어요.', pic: LEO_MAP, play: [7, 8, 9],
          left: [{ id: '1', e: '①', label: '빈칸 ①' }, { id: '2', e: '②', label: '빈칸 ②' }, { id: '3', e: '③', label: '빈칸 ③' }],
          right: [{ id: 'toy', label: 'toy store', say: "It's next to the market." }, { id: 'ball', label: 'baseball park', say: 'Go straight and turn right.' }, { id: 'shoe', label: 'shoe store', say: "It's next to the toy store." }],
          answer: { 1: 'toy', 2: 'ball', 3: 'shoe' }, hint: '장난감 가게는 시장(market) 바로 옆! 야구장은 분수대에서 직진하다 오른쪽!' },
        { type: 'choose', title: 'Jake는 어디에?', q: 'Jake는 지금 어디에 있나요?', play: [11], hint: 'zoo = 동물원',
          opts: [{ e: '🦁', t: 'the zoo', ko: '동물원' }, { e: '🏪', t: 'the market', ko: '시장' }, { e: '🧸', t: 'the toy store', ko: '장난감 가게' }, { e: '⚾', t: 'the baseball park', ko: '야구장' }], a: 0 },
      ],
      clues: ['fullmap'] },

    { id: 'alley', name: '골목길', emoji: '🚴', pin: [34, 36], bg: bg('bg/ep2_alley', '🚲', '자전거가 있는 골목', 'day'), npc: 'jake', mute: true,
      intro: [12], replay: [14, 15, 16, 17, 18],
      hints: ['Go straight = ⬆️ 한 블록, Turn left = ⬅️, Turn right = ➡️'],
      steps: [
        { type: 'speak', title: 'Jake의 길 안내', say: 'Go straight two blocks and turn left.', situ: 'Jake가 늘 하던 말: 두 블록 직진해서 왼쪽으로 돌라고 말해요.', hint: '"Go straight two blocks and turn left."', after: [13, 14] },
        { type: 'route', title: '옷 가게 찾아가기', before: [19], q: 'Jake의 안내를 듣고 화살표를 순서대로 눌러요. two blocks는 ⬆️ 두 번!', play: [15, 16], size: 6, start: [1, 5],
          answer: ['S', 'R', 'S', 'S', 'L'], ok: '옷 가게에 도착!',
          places: [{ x: 4.5, y: 2.5, e: '👕', name: 'clothes', c: '#ffe3c2' }, { x: 0.5, y: 3.5, e: '🏪', name: 'market' }, { x: 2.5, y: 1.5, e: '🧸', name: 'toy store' }, { x: 4.5, y: 4.5, e: '🦁', name: 'zoo' }, { x: 1.5, y: 1.5, e: '⚾', name: 'park' }],
          hint: '⬆️ Go straight → ➡️ Turn right → ⬆️⬆️ Go straight two blocks → ⬅️ Turn left' },
        { type: 'choose', title: '어느 쪽에 있어?', q: 'Jake가 마지막에 한 말이에요. 가게는 어느 쪽에 있나요?', play: [18], hint: 'right = 오른쪽, left = 왼쪽',
          opts: [{ e: '➡️', t: '오른쪽' }, { e: '⬅️', t: '왼쪽' }, { e: '⬆️', t: '앞쪽' }], a: 0, keep: true, after: [20] },
      ],
      clues: ['tip'] },

    { id: 'clothes', name: '옷 가게', emoji: '👕', pin: [54, 62], bg: bg('bg/ep2_shop', '🧤', "Ms. Lopez's 옷 가게", 'shop'), npc: 'lopez', mute: true,
      intro: [21], replay: [22, 23, 24, 26, 27, 29],
      hints: ['How much are these ~? = 이 ~은 얼마예요?'],
      steps: [
        { type: 'speak', title: '장갑 값 묻기', say: 'How much are these gloves?', situ: '손님처럼 이 장갑이 얼마인지 영어로 물어봐요.', hint: '"How much are these gloves?"', after: [22, 23, 24] },
        { type: 'speak', title: '사이즈 말하기', say: ['Small, please.', 'Small please'], situ: '"What size do you want?" 작은 사이즈로 달라고 말해요.', hint: '"Small, please."', after: [25, 26, 27] },
        { type: 'choose', title: '변장 물건 찾기', q: '쉿 박사가 어제 옷 가게에서 산 물건이 아닌 것은?', play: [26], hint: 'sunglasses, a cap, gloves를 샀어요.',
          opts: [{ e: '🧦', img: 'item/socks', t: 'socks' }, { e: '🕶️', img: 'item/sunglasses', t: 'sunglasses' }, { e: '🧢', img: 'item/cap', t: 'a cap' }, { e: '🧤', img: 'item/gloves', t: 'gloves' }], a: 0 },
        { type: 'montage', title: '변장 몽타주', before: [28], q: '쉿 박사가 변장했어요! 1탄 몽타주에서 바뀐 곳을 고쳐요.', play: [26, 27], parts: ['hair', 'glasses', 'shirt', 'hat'],
          start: { hair: 'short-curly', eyes: 'blue', glasses: 'yellow', shirt: 'green' }, answer: { hair: 'short-curly', glasses: 'sun', shirt: 'green', hat: 'cap' }, hint: 'sunglasses = 선글라스, a cap = 모자' },
        { type: 'choose', title: '쉿 박사는 어디로?', q: '쉿 박사는 옷 가게 다음에 어디로 갔나요?', play: [29], hint: 'market = 시장',
          opts: [{ e: '🛒', t: "Mr. Lee's store at the market" }, { e: '🦁', t: 'the zoo' }, { e: '🧸', t: 'the toy store' }, { e: '⚾', t: 'the baseball park' }], a: 0 },
      ],
      clues: ['disguise'] },

    { id: 'market', name: '시장 잡화점', emoji: '🛒', pin: [72, 32], bg: bg('bg/ep2_market', '🛒', "Mr. Lee's 잡화점", 'shop'), npc: 'lee', mute: true,
      intro: [30], replay: [32, 33, 34, 35],
      hints: ['hundred = 백(100), thousand = 천(1,000)'],
      steps: [
        { type: 'speak', title: '모자 값 묻기', say: 'How much is this cap?', situ: '아저씨께 이 모자가 얼마인지 물어봐요.', hint: '"How much is this cap?" — 한 개는 is this, 여러 개(장갑)는 are these', after: [31, 32] },
        { type: 'spell', title: '숫자 낱말', word: 'thousand', e: '🔢', ko: '천 (1,000)', hint: 't-h-o-u-s-a-n-d' },
        { type: 'keypad', title: '영수증 금고', q: '세 가격을 듣고 모두 더해요. 합계가 금고 비밀번호예요.', pic: RECEIPT_IMG, play: [33, 34, 35], answer: 15700, unit: '원', hint: 'seven hundred(700) + three thousand(3,000) + twelve thousand(12,000)', after: [36, 37] },
      ],
      clues: ['note'] },

    { id: 'storage', name: '배달 창고', emoji: '📦', pin: [86, 62], bg: bg('bg/ep2_storage', '📦', '배달 창고', 'room'), npc: 'jake',
      intro: [38], replay: [39, 40, 41],
      hints: ['Then = 그다음에'],
      steps: [
        { type: 'route', title: '쉿 박사의 집 찾기', q: 'Jake의 녹음을 듣고 화살표를 순서대로 눌러요.', play: [39, 40], size: 5, start: [2, 4],
          answer: ['S', 'S', 'R', 'S', 'L'], ok: '회색 집 앞에 도착!',
          places: [{ x: 3.5, y: 0.5, e: '🏚️', name: 'gray house', c: '#d0d4dc' }, { x: 2.5, y: 0.5, e: '👟', name: 'shoe store' }, { x: 0.5, y: 1.5, e: '🏪', name: 'market' }, { x: 1.5, y: 3.5, e: '🧸', name: 'toy store' }, { x: 3.5, y: 3.5, e: '👕', name: 'clothes' }],
          hint: '⬆️⬆️ → ➡️ → ⬆️ → ⬅️' },
        { type: 'choose', title: '무엇 옆?', q: '쉿 박사의 집은 무엇 옆에 있나요?', play: [41], hint: 'shoe store = 신발 가게',
          opts: [{ e: '👟', t: 'the shoe store' }, { e: '🧸', t: 'the toy store' }, { e: '🏪', t: 'the market' }, { e: '🦁', t: 'the zoo' }], a: 0 },
        { type: 'speak', title: '도착 확인', before: [42], say: "It's next to the shoe store.", situ: '쉿 박사의 집이 신발 가게 옆에 있다고 말해요.', hint: '"It\'s next to the shoe store."', after: [43, 44] },
      ],
      clues: ['house'] },
  ],
  ending: [{ bg: bg('bg/ep2_end', '🏚️', '조용한 회색 집', 'gray'), lines: [45] }],
};
