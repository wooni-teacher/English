# 5학년 영어 허브

학기별 영어 활동을 모아 두는 허브입니다. 기록은 각 기기(브라우저)에만 저장돼요.

## 들어 있는 활동
- `detective/` — 영어 탐정 사무소: 잃어버린 목소리 (방탈출 3탄, 2학기 Lesson 7~12)

## 그림·음성 넣는 방법
파일 이름만 맞춰 넣으면 코드를 고치지 않아도 바로 바뀌어요. 파일이 없으면 임시 그림과 기기 목소리가 나와요.

| 종류 | 폴더 | 이름 예 |
| --- | --- | --- |
| 인물 | `img/char/` | `emma.png`, `det_m.webp` |
| 배경 | `img/bg/` | `ep1_r1_home.png` |
| 단서·물건 | `img/item/` | `voice_bottle.png` |
| 표지·배지 | `img/ui/` | `title_ep1.png` |
| 대사 음성 | `audio/ep1/` ~ `audio/ep3/` | `ep1_03_emma.mp3`, `ep1_02_det_m.mp3` |
| 공통 대사 | `audio/common/` | `common_03_hiro.mp3` |
| 말하기 모범 발음 | `audio/expr/` | `expr_ep1_01.mp3` |

- 그림은 `.webp` → `.png` → `.jpg` 순서로 찾아요.
- 견습 탐정 대사는 `_m`(남자아이)·`_f`(여자아이) 두 파일이에요.
- 파일 이름 목록은 「영어 탐정 사무소 음성 대본과 이미지 시안 목록」 시트와 같아요.

## 대본을 고쳤을 때
`tools/script_data.py`를 고친 뒤 `python3 tools/gen_script_js.py`를 실행하면 `detective/data/script.js`가 다시 만들어져요.

## 테스터 모드
허브 첫 화면 아래 「🧪 테스터 모드」를 켜면 모든 탄·방이 열리고, 미션을 버튼으로 통과할 수 있어요.
