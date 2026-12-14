// 1탄 축제 뒤에 사라진 목소리 (Lesson 7 지난 일 · Lesson 8 외모)
// 숫자 = 음성 대본 시트 '1편 대본'의 번호 · 'c3' = '공통 대사' 3번
const bg = (img, emoji, label, tone) => ({ img, emoji, label, tone });

export default {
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
          opts: [{ e: '👵', t: 'Emma의 할머니 · 포도밭' }, { e: '👮', t: '경찰관 · 경찰서' }, { e: '👦', t: 'Emma의 친구 · 캠핑장' }, { e: '🎩', t: '마술사 · 축제 광장' }], a: 0 },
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
        { type: 'spell', title: '사진 제목 쓰기', word: 'festival', e: '🎪', ko: '축제', hint: 'f-e-s-t-i-v-a-l, 8글자예요.' },
        { type: 'choose', title: '흐릿한 사진', q: '흐릿한 사진 속 남자를 본 사람은 또 누구인가요?', before: [37, 38], play: [39], hint: 'Officer = 경찰관',
          opts: [{ e: '👮', t: 'Officer Ben' }, { e: '👧', t: 'Emma' }, { e: '👵', t: 'Grandma Rose' }, { e: '🎩', t: 'Max' }], a: 0 },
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
