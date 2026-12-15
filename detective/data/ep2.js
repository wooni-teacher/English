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

// 🧭 1인칭 탐험 — 2편: 길을 묻고 물건을 사요 (선생님 그림 EchoWalk)
// at: [x, y, 너비, 높이] (그림 왼쪽 위 기준 %) · 📐 영역 편집으로 고칠 수 있어요.
const E = n => 'explore/' + n, I = n => 'explore/items/' + n;
const back = (to, label, at = [36, 88, 28, 12]) => ({ id: 'back', type: 'exit', to, label, at, alwaysLabel: true });
const explore = {
  start: 'plaza',
  intro: [
    { who: 'hiro', text: '다시 에코 타운이에요! 이번엔 길을 묻고, 가게에서 물건을 사며 쉿 박사의 집을 찾아요.' },
    { who: 'hiro', text: '분수 옆의 Leo부터 만나 봐요. 그림을 끌어 둘러보고 반짝이는 곳을 눌러요!' },
  ],
  goal(S) {
    return [
      { scene: 'plaza', hot: 'leo', msg: '분수 옆 Leo를 눌러 길을 물어봐요!' },
      { scene: 'alley', hot: 'jake', msg: '꽃골목의 Jake를 눌러요!' },
      { scene: 'boutique_in', hot: 'lopez', msg: 'Ms. Lopez를 눌러 물건 값을 물어봐요!' },
      { scene: 'store_in', hot: 'lee', msg: 'Mr. Lee를 눌러 물건을 사요!' },
      { scene: 'wh_in', hot: 'jake2', msg: '창고 안의 Jake를 눌러요!' },
    ][Math.min(S.room, 4)];
  },
  scenes: {
    plaza: {
      id: 'plaza', name: '분수 광장', img: E('plaza'), amb: 'town', outdoor: true, fx: ['petals'], look: 35, next: ['market', 'corner_a'],
      hots: [
        { id: 'leo', type: 'npc', room: 0, pic: 'char/leo', label: 'Leo', at: [30, 42, 16, 56] },
        { id: 'fountain', type: 'zoom', label: '분수', emoji: '⛲', title: '분수', text: '분수 바닥에 동전이 반짝여요.', en: 'Make a wish!', enKo: '소원을 빌어 봐!', at: [4, 30, 18, 36] },
        { id: 'market', type: 'exit', to: 'market', label: '상점 거리', at: [62, 22, 38, 50] },
        { id: 'pier', type: 'exit', to: 'pier', label: '아치 너머 선착장', at: [44, 18, 15, 50] },
        { id: 'corner', type: 'exit', to: 'corner_a', label: '광장 건너 골목', at: [38, 80, 62, 20], alwaysLabel: true },
      ],
    },
    /* ---------- 길 찾기 골목 ---------- */
    corner_a: {
      id: 'corner_a', name: '갈림길 ①', img: E('corner_a'), amb: 'town', outdoor: true, fx: ['petals'], next: ['toy', 'park', 'corner_b'],
      arrive: [{ who: 'hiro', text: '갈림길이에요! Go straight, turn left, turn right — 어디로 갈까요?' }],
      hots: [
        { id: 'sign', type: 'sign', label: '길 안내판', title: '갈림길 안내판', at: [40, 62, 20, 18], alwaysLabel: true,
          lines: [{ en: 'Toy Store: Turn left.', ko: '장난감 가게: 왼쪽으로 돌아요.' }, { en: 'Park: Turn right.', ko: '공원: 오른쪽으로 돌아요.' }, { en: 'Zoo: Go straight.', ko: '동물원: 곧장 가요.' }] },
        { id: 'left', type: 'exit', to: 'toy', label: 'Turn left', at: [0, 20, 28, 44] },
        { id: 'straight', type: 'exit', to: 'corner_b', label: 'Go straight', at: [44, 18, 14, 42] },
        { id: 'right', type: 'exit', to: 'park', label: 'Turn right', at: [70, 20, 30, 44] },
        back('plaza', '분수 광장으로'),
      ],
    },
    corner_b: {
      id: 'corner_b', name: '갈림길 ②', img: E('corner_b'), amb: 'sea', outdoor: true, fx: ['petals'], next: ['zoo', 'shoe'],
      hots: [
        { id: 'sign', type: 'sign', label: '길 안내판', title: '갈림길 안내판', at: [30, 64, 18, 16], alwaysLabel: true,
          lines: [{ en: 'Zoo: Go straight.', ko: '동물원: 곧장 가요.' }, { en: 'Shoe Store: Go up the stairs.', ko: '신발 가게: 계단을 올라가요.' }, { en: 'Harbor: Turn left.', ko: '항구: 왼쪽으로 돌아요.' }] },
        { id: 'straight', type: 'exit', to: 'zoo', label: 'Go straight', at: [38, 8, 26, 54] },
        { id: 'stairs', type: 'exit', to: 'shoe', label: '계단 위로', at: [70, 12, 28, 64] },
        { id: 'left', type: 'exit', to: 'pier', label: 'Turn left', at: [0, 32, 26, 38] },
        back('corner_a', '갈림길 ①로'),
      ],
    },
    toy: {
      id: 'toy', name: '장난감 가게', img: E('toy_store'), amb: 'town', outdoor: true, next: ['corner_a'],
      hots: [
        { id: 'window', type: 'sign', label: '진열창 가격표', title: '장난감 가게 진열창', at: [8, 32, 30, 30],
          lines: [{ en: 'Ball — 3,000 won', ko: '공 — 3,000원' }, { en: 'Doll — 9,000 won', ko: '인형 — 9,000원' }, { en: 'Toy boat — 12,000 won', ko: '장난감 배 — 12,000원' }] },
        { id: 'door', type: 'zoom', label: '빨간 문', emoji: '🚪', title: '문에 붙은 쪽지', en: 'The toy store is next to the bakery.', enKo: '장난감 가게는 빵집 옆에 있어요.', at: [43, 30, 10, 48] },
        { id: 'ball', type: 'zoom', label: '비치볼', img: I('ball'), title: '진열창 속 공', en: 'How much is this ball?', en2: 'It\'s three thousand won.', enKo: '이 공은 얼마예요? 3,000원이에요.', at: [6, 46, 10, 16] },
        back('corner_a', '갈림길로'),
      ],
    },
    park: {
      id: 'park', name: '공원', img: E('park'), amb: 'garden', outdoor: true, fx: ['leaves'], next: ['corner_a'],
      hots: [
        { id: 'sign', type: 'zoom', label: 'PARK 표지판', emoji: '🌳', title: '공원 표지판', en: 'Echo Park — Open every day', enKo: '에코 공원 — 매일 열어요', at: [8, 30, 14, 22] },
        { id: 'bench', type: 'zoom', label: '벤치', emoji: '🪑', title: '벤치 위 쪽지', text: '누군가 급히 쓴 쪽지가 있어요.', en: 'Go straight and turn right at the shoe store.', enKo: '곧장 가다가 신발 가게에서 오른쪽으로 돌아요.', at: [36, 46, 14, 16] },
        { id: 'path', type: 'zoom', label: '공원 산책길', emoji: '🌸', title: '공원 산책길', text: '바다가 보이는 산책길이에요. 쉿 박사는 여기 없어요.', at: [46, 44, 34, 30] },
        back('corner_a', '갈림길로'),
      ],
    },
    zoo: {
      id: 'zoo', name: '동물원 입구', img: E('zoo_gate'), amb: 'garden', outdoor: true, fx: ['leaves'], next: ['corner_b'],
      hots: [
        { id: 'ticket', type: 'sign', label: '매표소', title: '동물원 매표소', at: [8, 32, 22, 32],
          lines: [{ en: 'Adult — 10,000 won', ko: '어른 — 10,000원' }, { en: 'Child — 5,000 won', ko: '어린이 — 5,000원' }] },
        { id: 'gate', type: 'zoom', label: '동물원 문', emoji: '🦒', title: 'ECHO ZOO', text: '오늘은 쉬는 날이래요.', en: 'Sorry, the zoo is closed today.', enKo: '미안해요, 오늘은 동물원이 쉬어요.', at: [46, 10, 40, 66] },
        back('corner_b', '갈림길로'),
      ],
    },
    shoe: {
      id: 'shoe', name: '신발 가게', img: E('shoe_store'), amb: 'sea', outdoor: true, next: ['corner_b'],
      hots: [
        { id: 'window', type: 'sign', label: '진열창 가격표', title: '신발 가게 진열창', at: [24, 21, 30, 46],
          lines: [{ en: 'Sneakers — 25,000 won', ko: '운동화 — 25,000원' }, { en: 'Boots — 40,000 won', ko: '부츠 — 40,000원' }] },
        { id: 'door', type: 'zoom', label: '가게 문', emoji: '👟', title: '신발 가게 문', en: 'The gray house is next to the shoe store.', enKo: '회색 집은 신발 가게 옆에 있어요.', at: [54, 26, 14, 52] },
        { id: 'gray', type: 'exit', label: '옆집 골목', at: [86, 20, 14, 60],
          lock: { open: 'flag:never', sign: 'Quiet, please.', ko: '조용히 해 주세요', style: 'note', msg: '옆 골목에 "Quiet, please." 쪽지가 붙어 있어요. 쉿 박사의 집이 가까운가 봐요! 단서를 더 모아요.' } },
        back('corner_b', '계단 아래로'),
      ],
    },
    /* ---------- 상점 거리 ---------- */
    market: {
      id: 'market', name: '상점 거리', img: E('market'), amb: 'town', outdoor: true, fx: ['petals'], next: ['boutique', 'store', 'alley'],
      hots: [
        { id: 'boutique', type: 'exit', to: 'boutique', label: '옷가게', at: [0, 3, 30, 70] },
        { id: 'store', type: 'exit', to: 'store', label: '잡화점', at: [70, 3, 30, 70] },
        { id: 'alley', type: 'exit', to: 'alley', label: '꽃골목', at: [36, 34, 28, 46],
          lock: { open: 'room>=1', sign: 'ROAD WORK', ko: '공사 중', style: 'work', msg: '골목이 공사 중이에요. 먼저 Leo에게 길을 물어봐요!' } },
        back('plaza', '분수 광장으로'),
      ],
    },
    alley: {
      id: 'alley', name: '꽃골목', img: E('alley'), amb: 'town', outdoor: true, fx: ['petals'], next: ['market'],
      arrive: [{ who: 'hiro', text: '자전거 옆에 Jake가 있어요! 목소리를 잃었대요.' }],
      hots: [
        { id: 'jake', type: 'npc', room: 1, pic: 'char/jake', label: 'Jake', at: [32, 32, 16, 62] },
        { id: 'bike', type: 'zoom', label: '자전거', emoji: '🚲', title: 'Jake의 배달 자전거', en: "Jake's Delivery", enKo: 'Jake의 배달', at: [4, 48, 24, 44] },
        { id: 'arch', type: 'exit', to: 'pier', label: '아치 너머 바다', at: [50, 14, 30, 50] },
        back('market', '상점 거리로', [62, 88, 30, 12]),
      ],
    },
    boutique: {
      id: 'boutique', name: '옷가게 앞', img: E('boutique'), amb: 'town', outdoor: true, next: ['boutique_in'],
      hots: [
        { id: 'door', type: 'exit', to: 'boutique_in', sound: 'door', label: '옷가게 안으로', at: [50, 20, 18, 60],
          lock: { open: 'room>=2', sign: 'Back in 10 minutes', ko: '10분 뒤에 돌아와요', style: 'note', msg: '가게 문에 "10분 뒤에 돌아와요" 쪽지가 있어요. Jake부터 도와줘요!' } },
        { id: 'dress', type: 'sign', label: '진열장 가격표', title: '옷가게 진열장', at: [28, 22, 14, 56], lines: [{ en: 'Dress — 20,000 won', ko: '원피스 — 20,000원' }, { en: 'Sun hat — 8,000 won', ko: '햇빛 모자 — 8,000원' }] },
        back('market', '거리로 돌아가기'),
      ],
    },
    boutique_in: {
      id: 'boutique_in', name: '옷가게 안', img: E('boutique_inside'), amb: 'indoor', look: 40, next: ['boutique'],
      arrive: [{ who: 'hiro', text: '가격표를 잘 읽어 봐요. 쉿 박사가 여기서 변장 물건을 샀대요!' }],
      hots: [
        { id: 'lopez', type: 'npc', room: 2, pic: 'char/lopez', label: 'Ms. Lopez', at: [30, 18, 17, 30] },
        { id: 'tshirt', type: 'zoom', label: '티셔츠', img: I('tshirt'), title: '빨간 티셔츠', en: 'How much is this T-shirt?', en2: 'It\'s ten thousand won.', enKo: '이 티셔츠는 얼마예요? 10,000원이에요.', at: [1, 7, 17, 32] },
        { id: 'cap', type: 'zoom', label: '모자', img: I('cap'), title: '파란 모자', en: 'How much is this cap?', en2: 'It\'s five thousand won.', enKo: '이 모자는 얼마예요? 5,000원이에요.', at: [18, 18, 10, 18] },
        { id: 'socks', type: 'zoom', label: '양말', img: I('socks'), title: '줄무늬 양말', en: 'How much are these socks?', en2: 'They\'re two thousand won.', enKo: '이 양말은 얼마예요? 2,000원이에요.', at: [16, 42, 14, 18] },
        { id: 'shoes', type: 'zoom', label: '운동화', emoji: '👟', title: '흰 운동화', en: 'How much are these sneakers?', en2: 'They\'re twenty thousand won.', enKo: '이 운동화는 얼마예요? 20,000원이에요.', at: [10, 60, 18, 20] },
        { id: 'mirror', type: 'zoom', label: '거울', emoji: '🪞', title: '큰 거울', text: '거울 앞에 초록 티셔츠 단추 하나가 떨어져 있어요.', at: [84, 14, 13, 62] },
        back('boutique', '밖으로'),
      ],
    },
    store: {
      id: 'store', name: '잡화점 앞', img: E('store'), amb: 'town', outdoor: true, next: ['store_in'],
      hots: [
        { id: 'door', type: 'exit', to: 'store_in', sound: 'door', label: '잡화점 안으로', at: [37, 20, 26, 60],
          lock: { open: 'room>=3', sign: 'Closed for lunch', ko: '점심시간이에요', style: 'note', msg: '"점심시간" 안내판이 걸려 있어요. 옷가게 사건부터 해결해요!' } },
        { id: 'fruit', type: 'sign', label: '과일 가격표', title: '과일 상자 가격표', at: [0, 58, 36, 36], lines: [{ en: 'Oranges — 2,000 won', ko: '오렌지 — 2,000원' }, { en: 'Tomatoes — 3,000 won', ko: '토마토 — 3,000원' }] },
        back('market', '거리로 돌아가기', [64, 88, 30, 12]),
      ],
    },
    store_in: {
      id: 'store_in', name: '잡화점 안', img: E('store_inside'), amb: 'indoor', look: 40, next: ['store'],
      arrive: [{ who: 'hiro', text: '선반의 가격표를 읽어 봐요. 영수증이 단서가 될 거예요!' }],
      hots: [
        { id: 'lee', type: 'npc', room: 3, pic: 'char/lee', label: 'Mr. Lee', at: [47, 16, 18, 29] },
        { id: 'shelf', type: 'sign', label: '선반 가격표', title: '잡화점 선반', at: [0, 18, 30, 56],
          lines: [{ en: 'Oranges — 2,000 won', ko: '오렌지 — 2,000원' }, { en: 'Bread — 3,000 won', ko: '빵 — 3,000원' }, { en: 'Milk — 1,000 won', ko: '우유 — 1,000원' }] },
        { id: 'basket', type: 'zoom', label: '장바구니', img: I('shopping_bag'), title: '계산대 옆 쇼핑백', en: 'Here you are. Thank you!', enKo: '여기 있어요. 고마워요!', at: [0, 74, 16, 26] },
        { id: 'counter', type: 'zoom', label: '계산대', img: I('receipt'), title: '계산대 위 영수증', text: '누군가 두고 간 영수증이에요. 합계 숫자가 지워져 있어요. Mr. Lee에게 물어봐요!', en: 'RECEIPT — Echo Market', at: [40, 39, 16, 22] },
        back('store', '밖으로', [64, 88, 30, 12]),
      ],
    },
    /* ---------- 선착장 · 배달 창고 ---------- */
    pier: {
      id: 'pier', name: '선착장', img: E('pier'), amb: 'sea', outdoor: true, shimmer: [[40, 42, 60, 50]], next: ['warehouse'],
      hots: [
        { id: 'warehouse', type: 'exit', to: 'warehouse', label: '배달 창고', at: [0, 0, 14, 90] },
        { id: 'boat', type: 'zoom', label: '보트', img: 'item/boat', title: '빨간 보트', en: 'The boat is next to the pier.', enKo: '보트는 선착장 옆에 있어요.', at: [52, 48, 36, 32] },
        back('plaza', '분수 광장으로'),
      ],
    },
    warehouse: {
      id: 'warehouse', name: '배달 창고', img: E('warehouse_closed'), states: [{ when: 'flag:whDoor', img: E('warehouse_open') }], amb: 'sea', outdoor: true, next: ['wh_in'],
      hots: [
        { id: 'open', type: 'toggle', flag: 'whDoor', sound: 'door', show: '!flag:whDoor', label: '창고 문 열기', at: [32, 36, 36, 56],
          lock: { open: 'room>=4', sign: 'CLOSED TODAY', ko: '오늘은 문을 닫았어요', style: 'note', msg: '창고가 잠겨 있어요. 잡화점 영수증 단서부터 찾아요!' } },
        { id: 'enter', type: 'exit', to: 'wh_in', show: 'flag:whDoor', label: '창고 안으로', at: [32, 30, 36, 62] },
        { id: 'box', type: 'zoom', label: '배달 상자', emoji: '📦', title: '배달 상자', en: 'To: The Gray House', enKo: '받는 곳: 회색 집', at: [10, 60, 18, 30] },
        back('pier', '선착장으로', [64, 88, 30, 12]),
      ],
    },
    wh_in: {
      id: 'wh_in', name: '배달 창고 안', img: E('warehouse_inside'), amb: 'sea', fx: ['dust'], look: 50, next: ['warehouse'],
      hots: [
        { id: 'jake2', type: 'npc', room: 4, pic: 'char/jake', label: 'Jake', at: [40, 30, 16, 64] },
        { id: 'radio', type: 'zoom', label: '무전기', img: I('radio'), title: '상자 위 무전기', en: 'Turn left at the shoe store.', enKo: '신발 가게에서 왼쪽으로 돌아요.', at: [15, 42, 24, 30] },
        { id: 'map', type: 'zoom', label: '지도 조각', img: I('map_piece'), title: '벽에 꽂힌 지도 조각', text: '회색 지붕 집에 동그라미가 그려져 있어요!', at: [0, 10, 14, 30] },
        back('warehouse', '밖으로', [64, 88, 30, 12]),
      ],
    },
  },
};

export default {
  explore,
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
          opts: [{ e: '👟', img: 'explore/shoe_store', t: 'the shoe store' }, { e: '🧸', img: 'explore/toy_store', t: 'the toy store' }, { e: '🏪', img: 'explore/market', t: 'the market' }, { e: '🦁', img: 'explore/zoo_gate', t: 'the zoo' }], a: 0 },
        { type: 'speak', title: '도착 확인', before: [42], say: "It's next to the shoe store.", situ: '쉿 박사의 집이 신발 가게 옆에 있다고 말해요.', hint: '"It\'s next to the shoe store."', after: [43, 44] },
      ],
      clues: ['house'] },
  ],
  ending: [{ bg: bg('bg/ep2_end', '🏚️', '조용한 회색 집', 'gray'), lines: [45] }],
};
