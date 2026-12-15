// 1탄 축제 뒤에 사라진 목소리 (Lesson 7 지난 일 · Lesson 8 외모)
// 숫자 = 음성 대본 시트 '1편 대본'의 번호 · 'c3' = '공통 대사' 3번
const bg = (img, emoji, label, tone) => ({ img, emoji, label, tone });


// 🧭 1인칭 탐험 — 에코 타운 (선생님 체험판 EchoWalk 연결 구조를 바탕으로 함)
// img: img/ 아래 그림 이름(확장자 없이). states: 조건이 맞으면 바뀌는 그림(열린 대문 등).
// at: [x, y, 너비, 높이] (그림 왼쪽 위 기준 %, 0~100) — 화면 크기와 상관없이 그림에 붙어 있어요.
// 테스터 모드의 📐 영역 편집으로 옮긴 뒤 📋 좌표 복사 → 여기에 붙여 넣으면 돼요.
const E = n => 'explore/' + n, I = n => 'explore/items/' + n;
const back = (to, label, at = [36, 88, 28, 12]) => ({ id: 'back', type: 'exit', to, label, at, alwaysLabel: true });
const explore = {
  start: 'arrival',
  intro: [
    { who: 'hiro', text: '에코 타운에 도착했어요! 그림 속 반짝이는 곳을 누르면 그쪽으로 걸어가거나 조사할 수 있어요.' },
    { who: 'hiro', text: '화면을 손가락으로 끌면 옆을 둘러볼 수 있어요. 길을 모르겠으면 저, 히로를 불러 주세요!' },
    { who: 'hiro', text: '먼저 왼쪽 청록색 문, Emma의 집부터 가 봐요!' },
  ],
  goal(S) {
    if (S.room === 0) return { scene: 'lounge', hot: 'emma', msg: 'Emma를 눌러서 이야기를 나눠요!' };
    return [
      null,
      { scene: 'farm_in', hot: 'rose', msg: 'Rose 할머니를 눌러 말을 걸어 봐요!' },
      { scene: 'camp_in', hot: 'tom', msg: 'Tom을 눌러 말을 걸어 봐요!' },
      { scene: 'police_in', hot: 'ben', msg: 'Ben 경찰관을 눌러 말을 걸어 봐요!' },
      { scene: 'stage', hot: 'emma', msg: '무대 앞의 Emma를 눌러요!' },
    ][Math.min(S.room, 4)];
  },
  scenes: {
    /* ---------- 마을 입구 · Emma의 집 ---------- */
    arrival: {
      id: 'arrival', name: '마을 입구', img: E('arrival'), amb: 'sea', outdoor: true, fx: ['petals'], shimmer: [[60, 30, 40, 22]], look: 30, next: ['emma_door', 'stairs'],
      hots: [
        { id: 'door', type: 'exit', to: 'emma_door', label: 'Emma의 집', at: [4, 18, 17, 66] },
        { id: 'stairs', type: 'exit', to: 'stairs', label: '돌계단', at: [42, 55, 36, 44] },
        { id: 'pot', type: 'zoom', label: '화분', img: I('flowers'), title: '문 옆 화분', text: '화분에 꽂힌 작은 팻말이 있어요.', en: 'Welcome to Echo Town!', enKo: '에코 타운에 온 걸 환영해요!', at: [23, 41, 13, 34] },
        { id: 'flags', type: 'sign', label: '축제 깃발', title: '깃발에 적힌 글씨', at: [74, 2, 26, 22], lines: [{ en: 'Echo Music Festival', ko: '에코 음악 축제' }, { en: 'This Saturday!', ko: '이번 토요일!' }] },
      ],
    },
    emma_door: {
      id: 'emma_door', name: 'Emma의 집 앞', img: E('emma_closed'), states: [{ when: 'flag:emmaDoor', img: E('emma_open') }], amb: 'town', outdoor: true, fx: ['petals'], next: ['lounge'],
      arrive: [{ who: 'hiro', text: '초록 대문 집이에요! 문을 눌러 열어 봐요.' }],
      hots: [
        { id: 'knock', type: 'toggle', flag: 'emmaDoor', sound: 'door', show: '!flag:emmaDoor', label: '문 두드리기', at: [31, 9, 32, 79],
          after: [{ who: 'emma', text: 'Come in, detectives!', sub: '들어와요, 탐정님들!', voice: true }] },
        { id: 'enter', type: 'exit', to: 'lounge', show: 'flag:emmaDoor', label: '거실로 들어가기', at: [32, 10, 30, 82] },
        { id: 'flowers', type: 'zoom', label: '흰 꽃 화분', img: I('flowers'), title: '흰 꽃 화분', text: '꽃이 활짝 피었어요. Emma가 매일 물을 주나 봐요.', at: [65, 36, 21, 52] },
        { id: 'lamp', type: 'zoom', label: '문패', emoji: '🏠', title: '문 옆 문패', en: "Emma's House", enKo: 'Emma의 집', at: [66, 4, 14, 26] },
        back('arrival', '마을 입구로', [0, 84, 28, 16]),
      ],
    },
    lounge: {
      id: 'lounge', name: 'Emma의 거실', img: [E('lounge'), 'bg/ep1_r1_home'], amb: 'indoor', fx: ['dust'], look: 55, next: ['exit_view', 'bookshelf'],
      hots: [
        { id: 'emma', type: 'npc', room: 0, pic: 'char/emma', label: 'Emma', at: [54, 14, 17, 76] },
        { id: 'album', type: 'photo', label: '방학 앨범', img: 'item/camp', title: 'Emma의 방학 앨범', back: 'I went camping and saw many stars.', backKo: '나는 캠핑을 가서 별을 많이 봤어.', at: [18, 52, 34, 44] },
        { id: 'grape', type: 'zoom', label: '포도밭 사진', emoji: '🍇', title: '앨범 속 포도밭 사진', en: 'I visited my grandma. She has a grape farm.', enKo: '할머니 댁에 갔어. 할머니는 포도밭이 있어.', at: [74, 58, 22, 30] },
        { id: 'tea', type: 'zoom', label: '찻잔', emoji: '🍵', title: '따뜻한 찻잔', text: '아직 따뜻해요. Emma가 방금까지 차를 마시고 있었나 봐요.', at: [0, 62, 14, 22] },
        { id: 'turnL', type: 'exit', to: 'exit_view', label: '← 현관 쪽 보기', at: [0, 4, 12, 56], alwaysLabel: true },
        { id: 'turnR', type: 'exit', to: 'bookshelf', label: '책장 쪽 보기 →', at: [88, 4, 12, 50], alwaysLabel: true },
      ],
    },
    bookshelf: {
      id: 'bookshelf', name: 'Emma의 책장', img: E('bookshelf'), amb: 'indoor', fx: ['dust'], next: ['lounge'],
      hots: [
        { id: 'diary', type: 'photo', label: '빨간 일기장', img: I('diary'), backImg: I('pages'), title: 'Emma의 일기장', back: 'I visited Grandma Rose yesterday. She lost her voice, too!', backKo: '어제 Rose 할머니 댁에 갔어. 할머니도 목소리를 잃어버렸어!', at: [36, 22, 16, 22] },
        { id: 'books', type: 'zoom', label: '책장', emoji: '📚', title: '책장', text: '여행 책이 가득해요. "Summer in Echo Town"이라는 책이 눈에 띄어요.', en: 'Summer in Echo Town', at: [6, 0, 28, 70] },
        { id: 'desk', type: 'drawer', label: '책상 서랍', img: I('lens'), title: '책상 서랍', text: '서랍 속에 돋보기가 있어요. 탐정에게 꼭 필요한 물건이에요!', at: [44, 58, 30, 22], flag: 'lens' },
        { id: 'window', type: 'zoom', label: '창밖', emoji: '🪟', title: '창밖 풍경', text: '창밖으로 등대가 보여요.', en: 'I can see the lighthouse.', at: [56, 0, 24, 40] },
        { id: 'turn', type: 'exit', to: 'lounge', label: '← 거실로', at: [84, 0, 16, 96], alwaysLabel: true },
      ],
    },
    exit_view: {
      id: 'exit_view', name: '거실 현관', img: [E('exit'), E('glass_door')], amb: 'indoor', next: ['arrival', 'lounge'],
      hots: [
        { id: 'out', type: 'exit', to: 'arrival', sound: 'door', label: '밖으로 나가기', at: [25, 3, 40, 90] },
        { id: 'hat', type: 'zoom', label: '모자걸이', emoji: '👒', title: '모자걸이', en: 'This is my straw hat.', enKo: '이건 내 밀짚모자야.', at: [5, 8, 16, 40] },
        { id: 'sofa', type: 'exit', to: 'lounge', label: '거실 안쪽으로 →', at: [73, 20, 27, 80], alwaysLabel: true },
      ],
    },
    /* ---------- 돌계단 · 광장 · 오르막 ---------- */
    stairs: {
      id: 'stairs', name: '돌계단', img: E('stairs'), amb: 'town', outdoor: true, fx: ['petals'], shimmer: [[55, 30, 45, 18]], next: ['plaza'],
      hots: [
        { id: 'down', type: 'exit', to: 'plaza', label: '분수 광장', at: [25, 34, 55, 52] },
        { id: 'pot', type: 'zoom', label: '빨간 꽃 화분', emoji: '🌺', title: '화분에 끼워진 쪽지', en: 'Grandma Rose lives on the grape farm.', enKo: 'Rose 할머니는 포도밭에 살아요.', at: [84, 50, 16, 34] },
        back('arrival', '마을 입구로', [0, 86, 26, 14]),
      ],
    },
    plaza: {
      id: 'plaza', name: '분수 광장', img: [E('plaza'), 'bg/ep2_fountain'], amb: 'town', outdoor: true, fx: ['petals'], next: ['pier', 'market', 'junction', 'uphill'],
      arrive: [{ who: 'hiro', text: '분수 광장이에요! 여기서 마을 여기저기로 갈 수 있어요.' }],
      hots: [
        { id: 'fountain', type: 'zoom', label: '분수', emoji: '⛲', title: '분수', text: '분수 바닥에 동전이 반짝여요.', en: 'Make a wish!', enKo: '소원을 빌어 봐!', at: [6, 30, 22, 40] },
        { id: 'uphill', type: 'exit', to: 'uphill', label: '분수 옆 오르막', at: [0, 13, 6, 82] },
        { id: 'pier', type: 'exit', to: 'pier', label: '아치 너머 선착장', at: [44, 18, 15, 50] },
        { id: 'market', type: 'exit', to: 'market', label: '상점 거리', at: [62, 22, 38, 50] },
        { id: 'junction', type: 'exit', to: 'junction', label: '광장 건너 삼거리', at: [38, 80, 62, 20], alwaysLabel: true },
      ],
    },
    uphill: {
      id: 'uphill', name: '오르막길', img: E('uphill'), amb: 'town', outdoor: true, fx: ['petals'], next: ['arrival'],
      hots: [
        { id: 'up', type: 'exit', to: 'arrival', label: '계단 위 마을 입구', at: [20, 22, 45, 60] },
        { id: 'door', type: 'exit', to: 'emma_door', label: 'Emma의 집', at: [65, 5, 16, 41] },
        back('plaza', '분수 광장으로', [66, 86, 34, 14]),
      ],
    },
    /* ---------- 삼거리 · 포도밭 ---------- */
    junction: {
      id: 'junction', name: '삼거리', img: E('junction'), amb: 'town', outdoor: true, fx: ['leaves'], next: ['vineyard', 'police', 'pier'],
      arrive: [{ who: 'hiro', text: '이정표가 있어요! 영어를 읽고 갈 곳을 골라요.' }],
      hots: [
        { id: 'sign', type: 'sign', label: '이정표', title: '삼거리 이정표', at: [56, 3, 16, 38],
          lines: [{ en: 'Harbor ↑', ko: '항구(선착장) ↑' }, { en: '← Vineyard', ko: '← 포도밭' }, { en: 'Police Station →', ko: '경찰서 →' }] },
        { id: 'vineyard', type: 'exit', to: 'vineyard', label: 'Vineyard', at: [0, 44, 30, 40] },
        { id: 'police', type: 'exit', to: 'police', label: 'Police Station', at: [74, 44, 26, 44] },
        { id: 'harbor', type: 'exit', to: 'pier', label: 'Harbor', at: [42, 46, 14, 26] },
        back('plaza', '분수 광장으로'),
      ],
    },
    vineyard: {
      id: 'vineyard', name: '포도밭 길', img: E('vineyard_path'), amb: 'garden', outdoor: true, fx: ['leaves'], next: ['gate'],
      hots: [
        { id: 'go', type: 'exit', to: 'gate', label: '포도밭 대문', at: [26, 9, 44, 60] },
        { id: 'grapes', type: 'zoom', label: '포도송이', emoji: '🍇', title: '탐스러운 포도', en: 'I picked grapes.', enKo: '나는 포도를 땄어.', at: [0, 40, 18, 40] },
        back('junction', '삼거리로'),
      ],
    },
    gate: {
      id: 'gate', name: '포도밭 대문', img: E('gate_closed'), states: [{ when: 'room>=1', img: E('gate_open') }], amb: 'garden', outdoor: true, fx: ['leaves'], next: ['vineyard'],
      hots: [
        { id: 'enter', type: 'exit', to: 'farm_in', label: '포도밭 안으로', at: [26, 35, 48, 60],
          lock: { open: 'room>=1', say: [{ who: 'hiro', text: '대문이 꽁꽁 잠겨 있어요. 먼저 Emma의 이야기를 들어 봐요!' }] } },
        back('vineyard', '포도밭 길로', [0, 86, 24, 14]),
      ],
    },
    /* ---------- 선착장 · 해안 · 캠핑장 · 축제 ---------- */
    pier: {
      id: 'pier', name: '선착장', img: E('pier'), amb: 'sea', outdoor: true, shimmer: [[40, 42, 60, 50]], next: ['coast', 'festival'],
      hots: [
        { id: 'coast', type: 'exit', to: 'coast', label: '해안 산책로', at: [16, 36, 22, 46] },
        { id: 'festival', type: 'exit', to: 'festival', label: '축제장으로', at: [56, 18, 30, 26] },
        { id: 'boat', type: 'zoom', label: '보트', img: 'item/boat', title: '빨간 보트', en: 'I rode in a boat.', enKo: '나는 보트를 탔어.', at: [52, 48, 36, 32] },
        { id: 'warehouse', type: 'exit', to: 'warehouse', label: '배달 창고', at: [0, 0, 14, 90] },
        back('plaza', '분수 광장으로'),
      ],
    },
    warehouse: {
      id: 'warehouse', name: '배달 창고', img: E('warehouse_closed'), amb: 'sea', outdoor: true, next: ['pier'],
      hots: [
        { id: 'door', type: 'exit', label: '창고 문', at: [32, 36, 36, 56],
          lock: { open: 'flag:never', sign: 'CLOSED TODAY', ko: '오늘은 문을 닫았어요', style: 'note', msg: '창고 문이 굳게 닫혀 있어요. 다음 사건에서 열릴지도 몰라요!' } },
        { id: 'box', type: 'zoom', label: '배달 상자', emoji: '📦', title: '배달 상자', en: 'To: Echo Town Festival', enKo: '받는 곳: 에코 타운 축제', at: [10, 60, 18, 30] },
        back('pier', '선착장으로', [64, 88, 30, 12]),
      ],
    },
    coast: {
      id: 'coast', name: '해안 산책로', img: E('coast'), amb: 'sea', outdoor: true, fx: ['petals'], shimmer: [[62, 30, 38, 30]], next: ['camp'],
      hots: [
        { id: 'go', type: 'exit', to: 'camp', label: '캠핑장 가는 길', at: [40, 30, 32, 54] },
        { id: 'sunset', type: 'zoom', label: '노을 지는 바다', emoji: '🌅', title: '노을', en: 'I saw the sunset.', enKo: '나는 노을을 봤어.', at: [74, 10, 26, 30] },
        back('pier', '선착장으로'),
      ],
    },
    camp: {
      id: 'camp', name: '캠핑장 입구', img: E('camp'), amb: 'garden', outdoor: true, next: ['coast'],
      hots: [
        { id: 'enter', type: 'exit', to: 'camp_in', label: '캠핑장 안으로', at: [24, 18, 50, 66],
          lock: { open: 'room>=2', sign: 'Campers only', ko: '관리인이 잠시 자리를 비웠어요', style: 'note', msg: '"잠시 외출 중" 안내판이 걸려 있어요. 포도밭 사건부터 해결해요!' } },
        { id: 'lantern', type: 'zoom', label: '랜턴', emoji: '🏮', title: '아치의 랜턴', en: 'I saw many stars at night.', enKo: '밤에 별을 많이 봤어.', at: [52, 10, 10, 22] },
        back('coast', '해안 산책로로'),
      ],
    },
    festival: {
      id: 'festival', name: '축제장', img: E('festival_closed'), states: [{ when: 'room>=4', img: E('festival_open') }], amb: 'sea', outdoor: true, next: ['pier'],
      hots: [
        { id: 'stage', type: 'exit', to: 'stage', label: '축제 무대', at: [0, 12, 46, 60],
          lock: { open: 'room>=4', say: [{ who: 'hiro', text: '빨간 밧줄이 쳐져 있어요. 축제 준비 중이래요. 경찰서에서 단서를 먼저 찾아요!' }] } },
        { id: 'rope', type: 'zoom', label: '빨간 밧줄', emoji: '🚧', title: '밧줄 앞 안내문', show: 'room<4', en: 'Festival opens soon!', enKo: '축제가 곧 시작해요!', at: [20, 56, 60, 34] },
        back('pier', '선착장으로', [70, 88, 30, 12]),
      ],
    },

    /* ---------- 사건 장소 안쪽 (인물과 대화·미션) ---------- */
    farm_in: {
      id: 'farm_in', name: '포도밭 안', img: E('farm_inside'), amb: 'garden', outdoor: true, fx: ['leaves'], look: 55, next: ['gate'],
      arrive: [{ who: 'hiro', text: 'Rose 할머니가 계세요! 눌러서 말을 걸어 봐요.' }],
      hots: [
        { id: 'rose', type: 'npc', room: 1, pic: 'char/rose', label: 'Rose 할머니', at: [50, 22, 15, 64] },
        { id: 'basket', type: 'zoom', label: '포도 바구니', emoji: '🧺', title: '포도가 가득한 바구니', en: 'I picked grapes.', enKo: '나는 포도를 땄어.', at: [6, 36, 22, 30] },
        { id: 'house', type: 'zoom', label: '할머니 집', emoji: '🏡', title: '언덕 위 할머니 집', en: "This is Grandma Rose's house.", enKo: '여기는 Rose 할머니의 집이에요.', at: [26, 14, 16, 14] },
        { id: 'bench', type: 'zoom', label: '나무 벤치', emoji: '🪑', title: '나무 벤치', text: '벤치 위에 축제 프로그램 종이가 떨어져 있어요.', en: 'Echo Music Festival · Last Saturday', at: [80, 36, 18, 28] },
        back('gate', '대문 밖으로', [34, 88, 30, 12]),
      ],
    },
    camp_in: {
      id: 'camp_in', name: '캠핑장 안', img: E('camp_inside'), amb: 'sea', outdoor: true, fx: ['dust'], look: 50, next: ['camp'],
      arrive: [{ who: 'hiro', text: '모닥불 옆에 Tom이 있어요! 말을 걸어 봐요.' }],
      hots: [
        { id: 'tom', type: 'npc', room: 2, pic: 'char/tom', label: 'Tom', at: [52, 24, 14, 64] },
        { id: 'tent', type: 'zoom', label: '텐트', emoji: '⛺', title: '텐트 안', en: 'I slept in a tent.', enKo: '나는 텐트에서 잤어.', at: [8, 14, 28, 42] },
        { id: 'fire', type: 'zoom', label: '모닥불', emoji: '🔥', title: '모닥불', en: 'We sang songs by the campfire.', enKo: '우리는 모닥불 옆에서 노래를 불렀어.', at: [27, 52, 21, 20] },
        { id: 'boat', type: 'zoom', label: '작은 보트', img: 'item/boat', title: '바닷가의 작은 보트', en: 'I rode in a boat.', enKo: '나는 보트를 탔어.', at: [74, 42, 13, 12] },
        { id: 'stars', type: 'zoom', label: '밤하늘', emoji: '✨', title: '별이 가득한 밤하늘', en: 'I saw many stars.', enKo: '나는 별을 많이 봤어.', at: [46, 0, 40, 26] },
        back('camp', '캠핑장 입구로', [34, 88, 30, 12]),
      ],
    },
    police_in: {
      id: 'police_in', name: '경찰서 안', img: E('police_inside'), amb: 'indoor', look: 50, next: ['police'],
      arrive: [{ who: 'hiro', text: 'Ben 경찰관이에요. 목격자를 찾고 있대요!' }],
      hots: [
        { id: 'ben', type: 'npc', room: 3, pic: 'char/ben', label: 'Ben 경찰관', at: [60, 24, 15, 66] },
        { id: 'board', type: 'zoom', label: '게시판', emoji: '📌', title: '사진 게시판', text: '몽타주를 붙일 빈자리가 가운데에 있어요.', en: 'Have you seen this man?', enKo: '이 남자를 본 적 있나요?', at: [13, 2, 35, 42] },
        { id: 'hat', type: 'zoom', label: '경찰 모자', emoji: '👮', title: '책상 위 경찰 모자', en: 'This is my police hat.', enKo: '이건 내 경찰 모자야.', at: [13, 46, 13, 14] },
        { id: 'drawer', type: 'drawer', label: '책상 서랍', img: I('lens'), title: '책상 서랍', text: '서랍 속에 돋보기와 수첩이 있어요. 몽타주를 그릴 준비 완료!', at: [40, 64, 9, 28] },
        { id: 'window', type: 'zoom', label: '창밖 골목', emoji: '🪟', title: '창밖 골목', text: '창밖으로 꽃골목이 보여요.', at: [74, 2, 24, 44] },
        back('police', '밖으로', [76, 88, 24, 12]),
      ],
    },
    stage: {
      id: 'stage', name: '축제 무대', img: E('festival_stage'), amb: 'sea', outdoor: true, fx: ['petals'], look: 50, next: ['festival'],
      arrive: [{ who: 'hiro', text: '무대 앞이에요! Emma가 기다리고 있어요.' }],
      hots: [
        { id: 'emma', type: 'npc', room: 4, pic: 'char/emma', label: 'Emma', at: [52, 24, 13, 60] },
        { id: 'mic', type: 'zoom', label: '마이크', emoji: '🎤', title: '무대 마이크', text: '마이크가 조용해요. 축제 날 무슨 일이 있었을까요?', at: [30, 26, 7, 38] },
        { id: 'guitar', type: 'zoom', label: '기타', emoji: '🎸', title: '무대 위 기타', en: 'I played the guitar.', enKo: '나는 기타를 쳤어.', at: [10, 32, 7, 26] },
        { id: 'drum', type: 'zoom', label: '드럼', emoji: '🥁', title: '드럼', en: 'I played the drums.', enKo: '나는 드럼을 쳤어.', at: [17, 36, 12, 22] },
        back('festival', '축제장으로', [34, 88, 30, 12]),
      ],
    },
    /* ---------- 경찰서 ---------- */
    police: {
      id: 'police', name: '경찰서', img: E('police'), amb: 'town', outdoor: true, next: ['junction'],
      hots: [
        { id: 'door', type: 'exit', to: 'police_in', label: '경찰서 문', sound: 'door', at: [36, 22, 28, 66],
          lock: { open: 'room>=3', sign: 'Back at 3:00', ko: '3시에 돌아와요', style: 'note', msg: 'Ben 경찰관이 순찰을 나갔대요. 캠핑장 사건부터 해결해요!' } },
        { id: 'notice', type: 'zoom', label: '문 위의 안내문', img: I('letter'), title: '문에 붙은 안내문', en: 'Have you seen this person? Please help us.', enKo: '이 사람을 본 적 있나요? 도와주세요.', at: [45, 43, 13, 20] },
        back('junction', '삼거리로', [0, 88, 30, 12]),
      ],
    },
    /* ---------- 상점 거리 · 꽃골목 · 탐정 사무소 ---------- */
    market: {
      id: 'market', name: '상점 거리', img: E('market'), amb: 'town', outdoor: true, fx: ['petals'], next: ['boutique', 'store', 'alley'],
      hots: [
        { id: 'boutique', type: 'exit', to: 'boutique', label: '옷가게', at: [0, 3, 30, 70] },
        { id: 'store', type: 'exit', to: 'store', label: '잡화점', at: [70, 3, 30, 70] },
        { id: 'alley', type: 'exit', to: 'alley', label: '꽃골목', at: [36, 34, 28, 46] },
        back('plaza', '분수 광장으로'),
      ],
    },
    boutique: {
      id: 'boutique', name: '옷가게', img: E('boutique'), amb: 'town', outdoor: true, next: ['market'],
      hots: [
        { id: 'dress', type: 'sign', label: '진열장 가격표', title: '옷가게 가격표', at: [28, 22, 14, 56], lines: [{ en: 'Dress — 20,000 won', ko: '원피스 — 20,000원' }, { en: 'Sun hat — 8,000 won', ko: '햇빛 모자 — 8,000원' }] },
        { id: 'open', type: 'zoom', label: '가게 문', emoji: '🚪', title: '가게 문 팻말', en: "Sorry, we're closed today.", enKo: '오늘은 문을 닫았어요.', at: [52, 22, 16, 56] },
        back('market', '거리로 돌아가기'),
      ],
    },
    store: {
      id: 'store', name: '잡화점', img: E('store'), amb: 'town', outdoor: true, next: ['market'],
      hots: [
        { id: 'fruit', type: 'sign', label: '과일 가격표', title: '과일 상자 가격표', at: [0, 58, 40, 36], lines: [{ en: 'Oranges — 2,000 won', ko: '오렌지 — 2,000원' }, { en: 'Tomatoes — 3,000 won', ko: '토마토 — 3,000원' }] },
        { id: 'door', type: 'zoom', label: '가게 안', emoji: '🛒', title: '잡화점 안', text: '선반에 병조림이 가득해요. 주인은 축제 준비로 바쁜가 봐요.', at: [37, 20, 26, 60] },
        back('market', '거리로 돌아가기'),
      ],
    },
    alley: {
      id: 'alley', name: '꽃골목', img: E('alley'), amb: 'town', outdoor: true, fx: ['petals'], next: ['pier', 'office'],
      hots: [
        { id: 'arch', type: 'exit', to: 'pier', label: '아치 너머 바다', at: [46, 14, 34, 60] },
        { id: 'office', type: 'exit', to: 'office', label: '탐정 사무소', at: [3, 5, 22, 82] },
        { id: 'bike', type: 'zoom', label: '자전거', emoji: '🚲', title: '바구니 달린 자전거', en: 'I rode a bike.', enKo: '나는 자전거를 탔어.', at: [8, 50, 22, 44] },
        back('market', '상점 거리로', [62, 88, 30, 12]),
      ],
    },
    office: {
      id: 'office', name: '탐정 사무소', img: E('office'), amb: 'town', outdoor: true, next: ['alley'],
      hots: [
        { id: 'door', type: 'zoom', label: '사무소 문', img: I('lens'), title: '우리 탐정 사무소', text: '사건을 해결하고 돌아올 우리 사무소예요. 지금은 수사 중!', en: 'Detective Office', at: [34, 3, 31, 92] },
        { id: 'mail', type: 'zoom', label: '우편함', img: I('letter'), title: '우편함 속 편지', en: 'Dear Detectives, please find our voices.', enKo: '탐정님들께, 우리 목소리를 찾아 주세요.', at: [65, 40, 10, 23] },
        back('alley', '꽃골목으로', [0, 88, 30, 12]),
      ],
    },
  },
};

export default {
  explore,
  no: 1, title: '축제 뒤에 사라진 목소리', sub: 'Lesson 7 지난 일 말하기 · Lesson 8 생김새 말하기',
  cover: bg('ui/title_ep1', '🎪', '1탄 표지', 'fest'),
  prologue: [
    { bg: bg('bg/ep1_office', '🕵️', '탐정 사무소', 'room'), lines: [1, 2], clue: 'letter' },
    { bg: bg('bg/ep1_office', '🕵️', '탐정 사무소', 'room'), lines: [3, 4, 5, 6], clue: 'ticket' },
    { bg: bg('bg/ep1_office', '🎫', '탐정 사무소', 'room'), lines: [7], pick: 'level' },
    { bg: bg('bg/ep1_town', '🏘️', '에코 타운', 'sea'), lines: [8] },
  ],
  map: { title: '에코 타운', bg: bg('bg/ep1_town', '🏘️', '에코 타운 지도', 'sea') },
  clues: {
    letter: { name: 'Emma의 편지', emoji: '💌', img: 'item/letter', text: '바다 건너 에코 타운에서 온 영어 편지와 녹음기.' },
    ticket: { name: '에코 타운행 비행기표', emoji: '🎫', img: 'item/ticket', text: '히로가 챙긴 비행기표. ECHO TOWN · 좌석 12A' },
    album: { name: 'Emma의 앨범', emoji: '📔', img: 'item/boat', text: '보트, 캠핑 별 사진 사이에 할머니의 포도밭 사진이 있었어요.' },
    diary: { name: '할머니 일기', emoji: '📖', img: 'item/diary_rose', text: '"I went to a music festival yesterday." 축제에서 쉿 하고 말한 이상한 남자를 봤대요.' },
    photo: { name: '흐릿한 사진', emoji: '📷', img: 'item/photo_blur', text: 'Tom이 축제에서 찍은 사진. 초록 티셔츠와 노란 안경만 어렴풋이 보여요.' },
    montage: { name: '몽타주', emoji: '🖼️', img: 'item/suspect_notebook', text: 'He has short curly hair. He is wearing yellow glasses and a green T-shirt. He has blue eyes.' },
    card: { name: '쉿 박사의 카드', emoji: '🃏', img: 'item/shush_card', text: '"Don\'t follow me. — Dr. Shush" 입술에 손가락을 댄 그림이 그려져 있어요.' },
    mappiece: { name: '찢어진 지도 조각', emoji: '🗺️', img: 'item/map_piece', text: '에코 타운 지도의 한 조각. 가게 이름이 몇 개 보여요. 2탄의 단서!' },
  },
  suspects: [
    { id: 'max', name: 'Max', img: 'char/max', e: '🎩', note: '마술사 · 짧은 생머리 · "I watched a movie yesterday."' },
    { id: 'lily', name: 'Lily', img: 'char/lily', e: '📷', note: '사진가 · 긴 생머리 · 주황색 원피스' },
    { id: 'cap', name: '모자 쓴 남자', img: 'char/shush_cap', e: '🧢', note: '모자 · 짧은 곱슬머리 · 말이 없음' },
  ],
  rooms: [
    { id: 'home', name: 'Emma의 집', emoji: '🏠', pin: [16, 68], bg: bg('bg/ep1_r1_home', '🏠', 'Emma의 집 거실', 'room'), npc: 'emma',
      intro: [9, 10, 11, 12, 13], replay: [11, 12, 14, 15, 16, 17],
      hints: ['대사를 다시 듣고 싶으면 왼쪽 아래 🔁 다시 듣기를 눌러요.'],
      steps: [
        { type: 'speak', title: 'Emma에게 방학 묻기', say: 'What did you do during the vacation?', situ: 'Emma에게 방학 동안 무엇을 했는지 영어로 물어봐요.', hint: '"What did you do during the vacation?" — 방학 동안 무엇을 했니?', after: [14, 15, 16] },
        { type: 'choose', title: '방학 사진 고르기', q: 'Emma가 캠핑을 가서 본 것은 무엇인가요?', play: [15], hint: 'saw는 see(보다)의 과거예요. many stars!',
          opts: [{ e: '⭐', img: 'item/camp', t: 'many stars', ko: '별 많이' }, { e: '🚤', img: 'item/boat', t: 'a boat', ko: '보트' }, { e: '🍉', img: 'item/watermelon', t: 'a watermelon', ko: '수박' }, { e: '🎬', img: 'item/movie', t: 'a movie', ko: '영화' }], a: 0 },
        { type: 'fill', title: '과거형 카드', text: 'I ___ camping and saw many stars.', a: 'went', opts: ['go', 'went', 'goed'], ko: '나는 캠핑을 가서 별을 많이 봤어.', hint: 'go(가다)의 과거는 goed가 아니라 went예요.' },
        { type: 'choose', title: '앨범 속 사람', q: '앨범 속 이 사람은 누구이고, 어디에 가면 만날 수 있나요?', play: [17], hint: 'grandma = 할머니, grape farm = 포도밭',
          opts: [{ e: '👵', img: 'cards/rose', t: 'Emma의 할머니 · 포도밭' }, { e: '👮', img: 'cards/ben', t: '경찰관 · 경찰서' }, { e: '👦', img: 'cards/tom', t: 'Emma의 친구 · 캠핑장' }, { e: '🎩', img: 'cards/max', t: '마술사 · 축제 광장' }], a: 0 },
      ],
      done: [18], clues: ['album'] },

    { id: 'farm', name: '포도밭', emoji: '🍇', pin: [33, 34], bg: bg('bg/ep1_r2_farm', '🍇', '할머니의 포도밭', 'farm'), npc: 'rose', mute: true,
      intro: [19, 20], replay: [22, 23, 24, 25],
      hints: ['할머니의 말을 🔁 다시 듣기로 들어 봐요.'],
      steps: [
        { type: 'speak', title: '쪽지 문장 말하기', say: 'I picked some grapes with my grandma.', situ: '포도 바구니 쪽지의 문장: 할머니와 포도를 땄다고 말해요.', hint: 'picked = 땄다, grapes = 포도. "I picked some grapes with my grandma."', after: [21, 22, 23, 24, 25] },
        { type: 'choose', title: '이상한 남자의 말', q: '할머니가 축제에서 본 이상한 남자는 뭐라고 말했나요?', play: [23, 24], hint: '목소리를 가져가는 사람이라면 무슨 말을 할까요? 쉿!',
          opts: [{ e: '🤫', t: 'Shhh...', ko: '쉿...' }, { e: '👋', t: 'Hello!', ko: '안녕!' }, { e: '🙏', t: 'Thank you!', ko: '고마워!' }, { e: '🏃', t: "Let's go!", ko: '가자!' }], a: 0 },
        { type: 'order', title: '할머니 일기 완성', before: [26], words: 'I went to a music festival yesterday.', extra: ['go', 'saw'], blank: 'went', ko: '나는 어제 음악 축제에 갔어.', hint: '누가(I) → 했다(went) → 어디에(to a music festival) → 언제(yesterday) 순서예요.' },
      ],
      clues: ['diary'] },

    { id: 'camp', name: '캠핑장', emoji: '⛺', pin: [52, 62], bg: bg('bg/ep1_r3_camp', '⛺', '바닷가 캠핑장', 'night'), npc: 'tom', mute: true,
      intro: [27], replay: [29, 30, 33, 34, 35, 36, 37, 39],
      hints: ['Tom의 말을 다시 들으면 사진의 짝을 찾을 수 있어요.'],
      steps: [
        { type: 'speak', title: 'Tom의 일기 읽기', say: 'I went camping with my dad.', situ: 'Tom의 일기 문장: 아빠와 캠핑을 갔다고 말해요.', hint: '"I went camping with my dad." — went = 갔다', after: [28, 29, 30, 31] },
        { type: 'match', title: '사진 짝 맞추기', before: [32], q: '사진(왼쪽)과 Tom의 말(오른쪽)을 이어요. 🔊를 누르면 들을 수 있어요.', play: [33, 34, 35, 36],
          left: [{ id: 'w', e: '🍉', img: 'item/watermelon', label: 'A' }, { id: 'm', e: '🎬', img: 'item/movie', label: 'B' }, { id: 'b', e: '🚤', img: 'item/boat', label: 'C' }, { id: 's', e: '⭐', img: 'item/camp', label: 'D' }, { id: 'sw', e: '🏊', img: 'item/swim', label: 'E' }, { id: 'f', e: '🎪', img: 'item/festival', label: 'F' }],
          right: [{ id: 'w', label: 'I ate a watermelon.', say: 'I ate a watermelon.' }, { id: 'm', label: 'I watched a movie.', say: 'I watched a movie.' }, { id: 'b', label: 'I rode in a boat.', say: 'I rode in a boat.' }, { id: 's', label: 'I saw many stars.', say: 'I went camping and saw many stars.' }, { id: 'sw', label: 'I swam in the sea.', say: 'I swam in the sea.' }, { id: 'f', label: 'I went to a music festival.', say: 'I went to a music festival.' }],
          answer: { w: 'w', m: 'm', b: 'b', s: 's', sw: 'sw', f: 'f' }, hint: 'ate = 먹었다, watched = 봤다(영화), rode = 탔다, saw = 봤다(별)' },
        { type: 'spell', title: '사진 제목 쓰기', word: 'festival', e: '🎪', img: 'item/festival', ko: '축제', hint: 'f-e-s-t-i-v-a-l, 8글자예요.' },
        { type: 'choose', title: '흐릿한 사진', q: '흐릿한 사진 속 남자를 본 사람은 또 누구인가요?', before: [37, 38], play: [39], hint: 'Officer = 경찰관',
          opts: [{ e: '👮', img: 'char/ben', t: 'Officer Ben' }, { e: '👧', img: 'char/emma', t: 'Emma' }, { e: '👵', img: 'char/rose', t: 'Grandma Rose' }, { e: '🎩', img: 'char/max', t: 'Max' }], a: 0 },
      ],
      clues: ['photo'] },

    { id: 'police', name: '경찰서', emoji: '👮', pin: [70, 32], bg: bg('bg/ep1_r4_police', '🚓', '에코 타운 경찰서', 'police'), npc: 'ben', mute: true,
      intro: [40], replay: [42, 43, 44, 45, 46],
      hints: ['경관님의 설명을 한 문장씩 들으며 몽타주를 바꿔 봐요.'],
      steps: [
        { type: 'speak', title: '생김새 묻기', say: 'What does he look like?', situ: '경관님께 그 남자가 어떻게 생겼는지 영어로 물어봐요.', hint: '"What does he look like?" — 그는 어떻게 생겼나요?', after: [41, 42] },
        { type: 'montage', title: '몽타주 만들기', before: [47], q: '경관님의 설명을 듣고 몽타주를 완성해요.', play: [43, 44, 45, 46], parts: ['hair', 'eyes', 'glasses', 'shirt'],
          answer: { hair: 'short-curly', eyes: 'blue', glasses: 'yellow', shirt: 'green' }, yes: [48], noLine: [49], hint: 'short curly hair · blue eyes · yellow glasses · green T-shirt' },
        { type: 'order', title: '몽타주 설명 쓰기', words: 'He has short curly hair.', extra: ['long', 'is'], blank: 'curly', ko: '그는 짧은 곱슬머리예요.', hint: '머리 모양은 He has ~ hair. 짧은(short) → 곱슬(curly) → 머리(hair) 순서예요.' },
        { type: 'fill', title: '옷차림 쓰기', text: 'He is ___ a green T-shirt.', a: 'wearing', opts: ['wearing', 'has', 'wear'], ko: '그는 초록색 티셔츠를 입고 있어요.', hint: '입고 있다 = is wearing' },
      ],
      clues: ['montage'] },

    { id: 'square', name: '축제 광장', emoji: '🎪', pin: [86, 60], bg: bg('bg/ep1_r5_square', '🎪', '축제가 끝난 광장', 'fest'), npc: 'emma',
      intro: [50], replay: [51, 52, 53, 54, 55],
      hints: ['몽타주를 떠올려요: 짧은 곱슬머리, 노란 안경, 초록 티셔츠!'],
      steps: [
        { type: 'suspect', title: '용의자 판정', q: '세 사람의 말을 듣고 수첩에 직접 표시한 뒤, 범인을 지목해요.', answer: 'cap', hint: 'Max는 짧은 생머리, Lily는 긴 생머리예요. 몽타주는 짧은 곱슬머리!',
          list: [
            { id: 'max', name: 'Max', job: '마술사', img: 'char/max', e: '🎩', play: [51, 52] },
            { id: 'lily', name: 'Lily', job: '사진가', img: 'char/lily', e: '📷', play: [53, 54] },
            { id: 'cap', name: '모자 쓴 남자', job: '???', img: 'char/shush_cap', e: '🧢', play: [55] },
          ] },
        { type: 'speak', title: '범인 지목하기', before: [56], say: ['He has short curly hair.', 'He is wearing yellow glasses.', "He's wearing a green T-shirt.", "He's wearing a cap.", 'He has blue eyes.'],
          situ: '범인의 생김새를 영어로 한 문장 말해요. (머리 모양 · 안경 · 옷 · 모자 중 하나)', hint: '"He has short curly hair." 또는 "He is wearing yellow glasses."', after: [57, 58, 59, 60] },
        { type: 'order', title: '수사 보고서', words: "He's wearing a cap.", extra: ['has', 'wear'], blank: 'cap', ko: '그는 모자를 쓰고 있어요.', hint: "He's wearing ~ = 그는 ~을 쓰고(입고) 있어요" },
      ],
      clues: ['card', 'mappiece'] },
  ],
  ending: [{ bg: bg('bg/ep1_end', '🎪', '축제 광장', 'fest'), lines: [61] }],
};
