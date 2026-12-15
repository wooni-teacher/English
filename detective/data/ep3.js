// 3탄 조용한 집의 비밀 (Lesson 11 집 안 물건 · Lesson 12 하고 싶은 일)
// 숫자 = 음성 대본 시트 '3편 대본'의 번호
const bg = (img, emoji, label, tone) => ({ img, emoji, label, tone });

// 🧭 1인칭 탐험 — 3편: Sam의 회색 집 (선생님 그림 EchoWalk)
// 방마다 on / in / under / next to 로 말할 수 있는 물건을 숨겨 두었어요.
const E = n => 'explore/' + n, I = n => 'explore/items/' + n;
const back = (to, label, at = [36, 88, 28, 12]) => ({ id: 'back', type: 'exit', to, label, at, alwaysLabel: true });
const where = (id, label, img, title, en, enKo, at) => ({ id, type: 'zoom', label, img, title, en, enKo, at });
const explore = {
  start: 'door',
  intro: [
    { who: 'hiro', text: '드디어 회색 집이에요. 문에 "Quiet, please."라고 쓰여 있어요.' },
    { who: 'hiro', text: '집 안 물건이 어디에 있는지 영어로 살펴보며, 방마다 숨은 목소리를 찾아요!' },
  ],
  goal(S) {
    return [
      { scene: 'garden', hot: 'emma', msg: '뒷마당 정원에서 Emma를 눌러요!' },
      { scene: 'kitchen', hot: 'emma', msg: '부엌에서 Emma를 눌러요!' },
      { scene: 'living', hot: 'emma', msg: '거실에서 Emma를 눌러요!' },
      { scene: 'bedroom', hot: 'emma', msg: '침실에서 Emma를 눌러요!' },
      { scene: 'attic', hot: 'sam', msg: '다락방의 Sam을 눌러요!' },
    ][Math.min(S.room, 4)];
  },
  scenes: {
    door: {
      id: 'door', name: '회색 집 앞', img: E('gray_closed'), states: [{ when: 'flag:grayDoor', img: E('gray_open') }], amb: 'sea', outdoor: true, next: ['hall'],
      hots: [
        { id: 'knock', type: 'toggle', flag: 'grayDoor', sound: 'door', show: '!flag:grayDoor', label: '문 열기', at: [35, 29, 21, 56],
          after: [{ who: 'hiro', text: '문이 스르르 열렸어요… 조용히 들어가 봐요.' }] },
        { id: 'enter', type: 'exit', to: 'hall', show: 'flag:grayDoor', label: '집 안으로', at: [35, 29, 21, 57] },
        { id: 'sign', type: 'zoom', label: '문패', emoji: '🤫', title: '문에 걸린 팻말', en: 'Shhh... Please be quiet.', enKo: '조용히 해 주세요.', at: [40, 36, 12, 14] },
        { id: 'shoe', type: 'zoom', label: '옆집 신발 가게', emoji: '👢', title: '옆집 신발 가게', en: 'It\'s next to the shoe store.', enKo: '회색 집은 신발 가게 옆에 있어요.', at: [70, 20, 26, 56] },
      ],
    },
    hall: {
      id: 'hall', name: '현관 복도', img: E('sam_hall'), amb: 'indoor', fx: ['dust'], look: 50, next: ['garden', 'kitchen', 'living', 'upstairs'],
      arrive: [{ who: 'hiro', text: '복도예요. 정면 문은 뒷마당, 왼쪽은 부엌, 오른쪽은 거실, 계단은 2층이에요.' }],
      hots: [
        { id: 'garden', type: 'exit', to: 'garden', label: '뒷마당 문', at: [47, 10, 12, 52] },
        { id: 'kitchen', type: 'exit', to: 'kitchen', label: '부엌', at: [0, 10, 20, 70],
          lock: { open: 'room>=1', sign: 'Quiet, please.', ko: '문이 잠겼어요', style: 'note', msg: '부엌 문이 잠겨 있어요. 열쇠가 어딘가에 있을 거예요. 뒷마당부터 가 봐요!' } },
        { id: 'living', type: 'exit', to: 'living', label: '거실', at: [78, 0, 22, 90],
          lock: { open: 'room>=2', sign: 'Quiet, please.', ko: '문이 잠겼어요', style: 'note', msg: '거실 문이 잠겨 있어요. 부엌을 먼저 살펴봐요!' } },
        { id: 'stairs', type: 'exit', to: 'upstairs', label: '2층 계단', at: [26, 0, 16, 72],
          lock: { open: 'room>=3', sign: 'Quiet, please.', ko: '올라갈 수 없어요', style: 'rope', msg: '계단에 줄이 쳐져 있어요. 거실을 먼저 살펴봐요!' } },
        where('ball', '빨간 공', I('ball'), '탁자 아래 공', 'The ball is under the table.', '공은 탁자 아래에 있어요.', [66, 70, 8, 14]),
        where('vase', '꽃병', null, '탁자 위 꽃병', 'The vase is on the table.', '꽃병은 탁자 위에 있어요.', [62, 44, 16, 18]),
        { id: 'out', type: 'exit', to: 'door', label: '현관 밖으로', at: [40, 88, 22, 12], alwaysLabel: true },
      ],
    },
    garden: {
      id: 'garden', name: '뒷마당 정원', img: E('sam_garden'), amb: 'garden', outdoor: true, fx: ['petals'], look: 45, next: ['hall'],
      hots: [
        { id: 'emma', type: 'npc', room: 0, pic: 'char/emma', label: 'Emma', at: [62, 30, 12, 60] },
        where('hat', '밀짚모자', I('hat'), '벤치 위 밀짚모자', 'The hat is on the bench.', '모자는 벤치 위에 있어요.', [27, 48, 11, 16]),
        where('can', '물뿌리개', null, '화분 옆 물뿌리개', 'There are many flowers in the garden.', '물뿌리개는 화분 옆에 있어요.', [44, 52, 10, 18]),
        { id: 'cat', type: 'zoom', label: '고양이 집', emoji: '🐈', title: '고양이 집', text: '고양이가 쌕쌕 자고 있어요. 목소리를 잃었나 봐요.', en: 'There is a cat in the garden.', enKo: '고양이는 고양이 집 안에 있어요.', at: [80, 52, 16, 24] },
        { id: 'line', type: 'zoom', label: '빨랫줄', emoji: '👕', title: '빨랫줄', text: '빨래가 바닷바람에 펄럭여요.', at: [56, 8, 30, 22] },
        back('hall', '복도로'),
      ],
    },
    kitchen: {
      id: 'kitchen', name: '부엌', img: E('sam_kitchen'), amb: 'indoor', look: 40, next: ['hall'],
      hots: [
        { id: 'emma', type: 'npc', room: 1, pic: 'char/emma', label: 'Emma', at: [58, 30, 12, 60] },
        where('cup', '빨간 컵', I('cup'), '식탁 위 컵', 'The cup is on the table.', '컵은 식탁 위에 있어요.', [27, 48, 7, 12]),
        where('ball', '파란 공', I('ball'), '식탁 아래 공', 'The ball is under the table.', '공은 식탁 아래에 있어요.', [22, 74, 9, 16]),
        { id: 'fridge', type: 'zoom', label: '냉장고', emoji: '🧊', title: '냉장고', text: '냉장고 문에 쪽지가 붙어 있어요.', en: 'There is a pot in the kitchen. Look in the pot!', enKo: '찬장 안에 병이 하나 있어요.', at: [29, 6, 14, 32] },
        { id: 'cupboard', type: 'zoom', label: '찬장', emoji: '🗄️', title: '찬장', text: '찬장 안이 반짝반짝 빛나요!', at: [62, 6, 20, 24] },
        back('hall', '복도로'),
      ],
    },
    living: {
      id: 'living', name: '거실', img: E('sam_living'), amb: 'indoor', fx: ['dust'], look: 40, next: ['hall'],
      hots: [
        { id: 'emma', type: 'npc', room: 2, pic: 'char/emma', label: 'Emma', at: [62, 30, 12, 60] },
        where('glasses', '안경', I('glasses'), '탁자 위 안경', 'The glasses are on the table.', '안경은 탁자 위에 있어요.', [36, 56, 10, 10]),
        where('ball', '빨간 공', I('ball'), '탁자 아래 공', 'The ball is under the table.', '공은 탁자 아래에 있어요.', [34, 72, 8, 14]),
        where('hat', '파란 모자', I('cap'), '바구니 안 모자', 'The hat is in the basket.', '모자는 바구니 안에 있어요.', [2, 66, 14, 20]),
        { id: 'photo', type: 'photo', label: '가족 사진 액자', img: I('photo_sam'), title: '벽에 걸린 오래된 사진', back: 'Sam, 10 years old. He loved singing.', backKo: '10살의 Sam. 노래하는 걸 좋아했어요.', at: [10, 12, 18, 28] },
        back('hall', '복도로'),
      ],
    },
    upstairs: {
      id: 'upstairs', name: '2층 복도', img: E('sam_upstairs'), amb: 'indoor', fx: ['dust'], look: 50, next: ['bedroom', 'bathroom', 'attic_door'],
      arrive: [{ who: 'hiro', text: '2층이에요! 왼쪽은 침실, 오른쪽은 욕실, 사다리 위는 다락방이에요.' }],
      hots: [
        { id: 'bedroom', type: 'exit', to: 'bedroom', label: '침실', at: [0, 10, 20, 64] },
        { id: 'bathroom', type: 'exit', to: 'bathroom', label: '욕실', at: [84, 14, 16, 64] },
        { id: 'ladder', type: 'exit', to: 'attic_door', label: '다락 사다리', at: [50, 6, 12, 62] },
        where('ball', '빨간 공', I('ball'), '의자 아래 공', 'The ball is under the stool.', '공은 의자 아래에 있어요.', [40, 58, 8, 14]),
        { id: 'down', type: 'exit', to: 'hall', label: '아래층으로', at: [6, 80, 30, 20], alwaysLabel: true },
      ],
    },
    bedroom: {
      id: 'bedroom', name: '침실', img: E('sam_bedroom'), amb: 'indoor', fx: ['dust'], look: 50, next: ['desk'],
      hots: [
        { id: 'emma', type: 'npc', room: 3, pic: 'char/emma', label: 'Emma', at: [4, 30, 11, 60] },
        where('ball', '공', I('ball'), '침대 아래 공', 'There is a bed.', '공은 침대 아래에 있어요.', [30, 66, 8, 14]),
        where('hat', '밀짚모자', I('hat'), '가방 위 모자', 'The hat is on the suitcase.', '모자는 가방 위에 있어요.', [12, 68, 14, 16]),
        { id: 'closet', type: 'zoom', label: '옷장', emoji: '🚪', title: '옷장', text: '옷장 안에 작은 무대 의상이 걸려 있어요.', en: 'The clothes are in the closet.', enKo: '옷은 옷장 안에 있어요.', at: [30, 8, 20, 40] },
        { id: 'desk', type: 'exit', to: 'desk', label: '책상 가까이 보기', at: [60, 25, 36, 43] },
        back('upstairs', '2층 복도로'),
      ],
    },
    desk: {
      id: 'desk', name: 'Sam의 책상', img: E('desk_closed'), states: [{ when: 'flag:samDesk', img: E('desk_open') }], amb: 'indoor', fx: ['dust'], next: ['bedroom'],
      hots: [
        { id: 'drawer', type: 'toggle', flag: 'samDesk', sound: 'drawer', show: '!flag:samDesk', label: '서랍 열기', at: [8, 69, 84, 29],
          after: [{ who: 'hiro', text: '서랍 안에 빛나는 병과 편지가 있어요!' }] },
        { id: 'diary', type: 'photo', label: '일기장', img: I('diary'), backImg: I('pages'), title: 'Sam의 일기장', back: 'I want to sing again. But I am afraid.', backKo: '다시 노래하고 싶어. 하지만 무서워.', at: [38, 37, 26, 27] },
        { id: 'bottle', type: 'zoom', label: '목소리 병', img: I('bottle'), show: 'flag:samDesk', title: '서랍 속 목소리 병', text: '병 속에서 작은 노랫소리가 들려요.', en: 'The bottle is in the drawer.', enKo: '병은 서랍 안에 있어요.', at: [26, 69, 33, 24] },
        { id: 'letter', type: 'zoom', label: '편지', img: I('letter'), show: 'flag:samDesk', title: '서랍 속 편지', en: 'I\'m sorry, everyone.', enKo: '에코 타운에게, 미안해요.', at: [61, 68, 24, 23] },
        back('bedroom', '침실로', [0, 0, 20, 12]),
      ],
    },
    bathroom: {
      id: 'bathroom', name: '욕실', img: E('sam_bathroom'), amb: 'indoor', look: 50, next: ['upstairs'],
      hots: [
        where('towel', '파란 수건', null, '욕조 위 수건', 'The towel is on the bathtub.', '수건은 욕조 위에 있어요.', [14, 56, 18, 16]),
        where('cup', '빨간 컵', I('cup'), '세면대 위 컵', 'There are toothbrushes in the bathroom.', '컵은 세면대 위에 있어요.', [56, 38, 8, 12]),
        { id: 'mirror', type: 'zoom', label: '거울', emoji: '🪞', title: '김이 서린 거울', text: '거울에 손가락으로 쓴 글씨가 보여요.', en: 'I want to talk again. But I\'m scared.', enKo: '나는 노래하고 싶어.', at: [46, 8, 16, 26] },
        back('upstairs', '2층 복도로'),
      ],
    },
    attic_door: {
      id: 'attic_door', name: '다락 문', img: E('attic_closed'), states: [{ when: 'room>=4', img: E('attic_open') }], amb: 'indoor', fx: ['dust'], next: ['attic'],
      hots: [
        { id: 'hatch', type: 'exit', to: 'attic', label: '다락방으로', at: [28, 0, 50, 58],
          lock: { open: 'room>=4', say: [{ who: 'hiro', text: '다락 문에 자물쇠가 걸려 있어요. 침실에서 마지막 단서를 찾아요!' }] } },
        { id: 'lamp', type: 'zoom', label: '벽등', emoji: '🏮', title: '벽등', text: '다락 쪽에서 작은 노랫소리가 새어 나와요.', at: [80, 20, 14, 26] },
        back('upstairs', '2층 복도로'),
      ],
    },
    attic: {
      id: 'attic', name: '다락방', img: E('sam_attic'), amb: 'indoor', fx: ['dust'], look: 50, next: [],
      arrive: [{ who: 'hiro', text: '목소리 병이 가득해요… 그리고 누군가 있어요.' }],
      hots: [
        { id: 'sam', type: 'npc', room: 4, pic: 'char/shush_cap', label: 'Sam', at: [42, 26, 16, 68] },
        { id: 'bottles', type: 'zoom', label: '목소리 병 선반', img: I('bottle'), title: '선반 위 목소리 병들', en: 'The bottles are on the shelf.', enKo: '병들은 선반 위에 있어요.', at: [0, 4, 22, 44] },
        where('train', '장난감 기차', null, '상자 위 장난감 기차', 'The toy train is on the box.', '장난감 기차는 상자 위에 있어요.', [6, 58, 22, 26]),
        { id: 'boat', type: 'zoom', label: '장난감 배', emoji: '⛵', title: '책장 옆 장난감 배', text: '어린 Sam이 갖고 놀던 배 같아요.', en: 'The boat is next to the bookshelf.', enKo: '배는 책장 옆에 있어요.', at: [82, 58, 16, 26] },
      ],
    },
  },
};

export default {
  explore,
  no: 3, title: '조용한 집의 비밀', sub: 'Lesson 11 집 안 물건 말하기 · Lesson 12 하고 싶은 일 말하기',
  cover: bg('ui/title_ep3', '🏚️', '3탄 표지', 'gray'), coverText: false,
  cast: { shush: { name: 'Sam (Dr. Shush)', pic: 'char/sam' } },
  prologue: [
    { bg: bg('bg/ep3_door', '🏚️', '쉿 박사의 집 앞', 'gray'), lines: [1, 2, 3], pick: 'level' },
  ],
  map: { title: '쉿 박사의 집', bg: bg('bg/ep3_door', '🏚️', '쉿 박사의 집', 'gray') },
  clues: {
    key: { name: '현관 열쇠', emoji: '🔑', img: 'bg/ep3_r1_garden', text: '고양이 밑에 있던 열쇠. 현관문이 열렸어요.' },
    bottle: { name: '목소리 병', emoji: '🫙', img: 'item/voice_piece', text: '냄비 속에 숨겨져 있던 병. 할머니의 목소리가 담겨 있었어요.' },
    photo: { name: '어린 Sam의 사진', emoji: '🖼️', img: 'item/album_sam', text: '혼자 울고 있는 어린 남자아이. 사진 뒤에 Sam이라고 적혀 있어요.' },
    diary: { name: 'Sam의 일기장', emoji: '📓', img: 'bg/ep3_r4_bed', text: '"I want to talk again. But I\'m scared."' },
    letter: { name: 'Emma의 감사 편지', emoji: '💌', img: 'item/letter', text: 'Dear detectives, thank you. Echo Town is not quiet now!' },
  },
  rooms: [
    { id: 'garden', name: '정원', emoji: '🌷', pin: [16, 66], bg: bg('bg/ep3_r1_garden', '🌷', '꽃이 가득한 정원', 'farm'), npc: 'emma', npcX: 80,
      intro: [4, 5], replay: [4, 5],
      hints: ['There is + 하나, There are + 여러 개'],
      steps: [
        { type: 'choose', title: '정원에 있는 것', q: '정원에 많이 있는 것은 무엇인가요?', play: [4], hint: 'many flowers = 꽃이 많이',
          opts: [{ e: '🌷', t: 'many flowers' }, { e: '🐱', t: 'many cats' }, { e: '🪑', t: 'many chairs' }, { e: '📚', t: 'many books' }], a: 0 },
        { type: 'speak', title: '고양이 깨우기', before: [6], say: 'There is a cat in the garden.', situ: '고양이를 깨우는 주문: 정원에 고양이가 한 마리 있다고 말해요.', hint: '"There is a cat in the garden."', after: [7] },
        { type: 'fill', title: 'is? are?', text: 'There ___ many flowers in the garden.', a: 'are', opts: ['is', 'are', 'am'], hint: '여러 개(many flowers)는 There are!' },
      ],
      clues: ['key'] },

    { id: 'kitchen', name: '부엌', emoji: '🍲', pin: [34, 36], bg: bg('bg/ep3_r2_kitchen', '🍲', '부엌', 'room'), npc: 'emma',
      intro: [8, 9, 10, 11], replay: [9, 10, 11],
      hints: ['Look in the pot! = 냄비 안을 봐!'],
      steps: [
        { type: 'choose', title: '병 찾기', q: '목소리 병은 어디에 숨어 있나요?', play: [10], hint: 'pot = 냄비',
          opts: [{ e: '🍲', t: 'in the pot' }, { e: '🥄', t: 'under the spoon' }, { e: '🪑', t: 'on the chair' }, { e: '🛋️', t: 'on the sofa' }], a: 0 },
        { type: 'fill', title: '부엌 그리기', text: 'There ___ two spoons in the kitchen.', a: 'are', opts: ['is', 'are', 'am'], play: [11], hint: '숟가락 두 개 = 여러 개 → are' },
        { type: 'speak', title: '병 열기', before: [12], say: 'I went to a music festival.', situ: '병 이름표에 적힌 할머니의 문장: 음악 축제에 갔다고 말해요. (1탄에서 들었어요!)', hint: '"I went to a music festival."' },
      ],
      clues: ['bottle'] },

    { id: 'living', name: '거실', emoji: '🛋️', pin: [54, 62], bg: bg('bg/ep3_r3_living', '🛋️', '거실', 'room'), npc: 'emma',
      intro: [13, 14], replay: [14, 16],
      hints: ['vase = 꽃병, clock = 시계, sofa = 소파, album = 앨범'],
      steps: [
        { type: 'speak', title: '거실 묻기', say: "What's in the living room?", situ: 'Emma에게 거실에 무엇이 있는지 물어봐요.', hint: '"What\'s in the living room?"', after: [14] },
        { type: 'match', title: '거실 물건 이름', q: '그림과 영어 낱말을 이어요.',
          left: [{ id: 'v', e: '🏺' }, { id: 'c', e: '🕰️' }, { id: 's', e: '🛋️' }, { id: 'a', e: '📔' }],
          right: [{ id: 'v', label: 'a vase', say: 'There is a vase.' }, { id: 'c', label: 'a clock', say: 'There is a clock.' }, { id: 's', label: 'a sofa', say: 'There is a sofa.' }, { id: 'a', label: 'an album', say: 'There is an album.' }],
          answer: { v: 'v', c: 'c', s: 's', a: 'a' } },
        { type: 'choose', title: '앨범 속 비밀', before: [15], pic: '<img class="kp-pic wide" src="../img/item/album_sam.webp" alt="어린 Sam의 사진">', q: '어린 Sam에게 무슨 일이 있었나요?', play: [16], hint: 'mistake = 실수, laughed = 웃었다',
          opts: [{ e: '😢', t: '실수를 했는데 사람들이 웃었다' }, { e: '🗺️', t: '길을 잃었다' }, { e: '🎪', t: '축제에 못 갔다' }, { e: '🎒', t: '가방을 잃어버렸다' }], a: 0, after: [17] },
      ],
      clues: ['photo'] },

    { id: 'bedroom', name: '침실과 욕실', emoji: '🛏️', pin: [72, 32], bg: bg('bg/ep3_r4_bed', '🛏️', '침실과 욕실', 'night'), npc: 'emma',
      intro: [18, 19], replay: [18, 19, 21],
      hints: ['bedroom = 침실, bathroom = 욕실, toothbrushes = 칫솔들'],
      steps: [
        { type: 'choose', title: '욕실 살피기', q: '욕실에 있는 것은 무엇인가요?', play: [19], hint: 'toothbrushes = 칫솔들, hairdryer = 헤어드라이어',
          opts: [{ e: '🪥', img: 'bg/ep3_r4_bath', t: '칫솔 여러 개와 헤어드라이어' }, { e: '🛏️', img: 'bg/ep3_r4_bed', t: '침대와 책' }, { e: '🍲', img: 'bg/ep3_r2_kitchen', t: '냄비와 숟가락' }, { e: '🏺', img: 'bg/ep3_r3_living', t: '꽃병과 시계' }], a: 0 },
        { type: 'order', title: '일기장 첫 문장', before: [20], words: 'There are many books in the bedroom.', extra: ['is', 'bed'], blank: 'books', hint: 'There are → many books → in the bedroom' },
        { type: 'choose', title: '일기 마지막 장', q: 'Sam의 일기 마지막 문장은 무슨 뜻일까요?', play: [21], hint: 'want to talk = 말하고 싶다, scared = 무서운',
          opts: [{ e: '😟', t: '다시 말하고 싶어. 하지만 무서워.' }, { e: '😴', t: '이제 자고 싶어. 너무 피곤해.' }, { e: '😠', t: '시끄러운 게 싫어. 조용히 해.' }, { e: '😋', t: '배가 고파. 냄비를 찾아야 해.' }], a: 0, after: [22] },
        { type: 'speak', title: '마지막 병 열기', say: 'There are toothbrushes in the bathroom.', situ: '칫솔 컵 뒤의 병을 여는 주문: 욕실에 칫솔이 여러 개 있다고 말해요.', hint: '"There are toothbrushes in the bathroom."' },
      ],
      clues: ['diary'] },

    { id: 'attic', name: '다락방', emoji: '🫙', pin: [86, 62], bg: bg('bg/ep3_r5_attic', '🫙', '목소리 병이 가득한 다락방', 'attic'), npc: null,
      intro: [23, 24, 25, 26, 27], replay: [25, 26, 29],
      hints: ['What do you want to do? = 너는 무엇을 하고 싶니?'],
      steps: [
        { type: 'speak', title: '하고 싶은 일 묻기', before: [28], say: 'What do you want to do?', situ: 'Sam 아저씨에게 무엇을 하고 싶은지 물어봐요.', hint: '"What do you want to do?"', after: [29] },
        { type: 'speak', title: 'Sam 위로하기', say: "It's okay. Let's talk together.", ko: '괜찮아요. 함께 이야기해요.', situ: 'Sam 아저씨에게 괜찮다고, 함께 이야기하자고 영어로 말해요.', hint: '"It\'s okay. Let\'s talk together."' },
        { type: 'order', title: 'Sam의 소원', words: 'I want to make friends.', extra: ['wants', 'go'], blank: 'friends', hint: 'I want to + 하고 싶은 일(make friends)' },
        { type: 'speak', title: '함께 하자!', before: [30], say: ["Let's go camping.", "Let's go fishing.", "Let's go hiking.", "Let's take a walk.", "Let's make a video.", "Let's learn the guitar.", "Let's go ice-skating."],
          situ: 'Sam 아저씨에게 함께 할 일을 Let\'s로 제안해요. (캠핑·낚시·하이킹·산책·영상 만들기 무엇이든!)', hint: '"Let\'s go camping." 처럼 Let\'s 뒤에 하고 싶은 일을 붙여요.', after: [31, 32] },
        { type: 'speak', title: '마지막 주문', before: [33], say: "Let's do it together.", situ: '모두 함께 말해요: 함께 하자!', hint: '"Let\'s do it together."' },
      ],
      clues: [] },
  ],
  ending: [
    { bg: bg('bg/ep3_peace', '🫙', '목소리가 돌아온 다락방', 'attic'), lines: [34, 35, 36] },
    { bg: bg('bg/ep3_end_festival', '🎉', '다시 열린 축제', 'fest'), lines: [37] },
    { bg: bg('bg/ep3_end_festival', '💌', '다시 열린 축제', 'fest'), lines: [38], clue: 'letter' },
    { bg: bg('bg/ep1_office', '🕵️', '탐정 사무소', 'room'), lines: [39, 40] },
  ],
};
