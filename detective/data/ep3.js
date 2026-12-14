// 3탄 조용한 집의 비밀 (Lesson 11 집 안 물건 · Lesson 12 하고 싶은 일)
// 숫자 = 음성 대본 시트 '3편 대본'의 번호
const bg = (img, emoji, label, tone) => ({ img, emoji, label, tone });

export default {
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
