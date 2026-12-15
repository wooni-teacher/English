# Lesson 속지 페이지(s2/l7 ~ s2/l12) 만들기: python3 tools/gen_lessons.py
# 선생님 속지 그림(img/ui/lesson_N.webp, 1672×941)을 배경으로 쓰고, 버튼 자리에 누르는 곳을 얹어요.
# 좌표는 그림 기준 픽셀 [x1, y1, x2, y2] 이에요. 그림을 바꾸면 여기 좌표만 맞추면 돼요.
import os, sys, html, json
sys.path.insert(0, os.path.dirname(__file__))
from script_data import EXPR
ROOT = os.path.join(os.path.dirname(__file__), '..')
W, H = 1672, 941
TITLE = {7: '지난 일 말하기', 8: '생김새 말하기', 9: '길 묻고 답하기', 10: '물건 값 묻고 사기', 11: '집 안에 있는 것 말하기', 12: '하고 싶은 일 말하기'}
EP = {7: 1, 8: 1, 9: 2, 10: 2, 11: 3, 12: 3}
# 속지 속 표현 카드 6개(위 줄 3개 → 아래 줄 3개 순서)
CARDS = {
 7: ["What did you do during the vacation?", "How was your vacation?", "I rode in a boat.", "I went camping and saw many stars.", "I went to a music festival.", "I picked some grapes with my grandma."],
 8: ["What does he look like?", "What does she look like?", "He has short curly hair.", "She has long straight hair.", "He is wearing yellow glasses.", "She is wearing an orange dress."],
 9: ["Where is the toy store?", "Where is the baseball park?", "Where is the shoe store?", "Go straight and turn right.", "Go straight two blocks and turn left.", "It's on your left."],
 10: ["Can I help you?", "Yes, please.", "How much are these gloves?", "How much is this cap?", "They're 10,000 won.", "What size do you want?"],
 11: ["What's in the kitchen?", "There is a pot in the kitchen.", "There are two spoons in the kitchen.", "What's in the living room?", "There is a vase in the living room.", "There is a clock."],
 12: ["What do you want to do?", "I want to go camping.", "I want to go fishing.", "I want to learn the guitar.", "Let's go camping.", "That's a good idea."],
}
# 그림 속 자리: back(영어 허브), go(탐정 시작 버튼), all(전체 보기), cols(카드 열 x범위 3개), rows(카드 줄 y범위 2개)
POS = {
 7:  dict(back=[14, 10, 220, 64],  go=[886, 376, 1465, 458], all=[1462, 622, 1636, 670], cols=[[44, 556], [585, 1081], [1110, 1634]], rows=[[695, 795], [813, 917]]),
 8:  dict(back=[36, 8, 240, 62],   go=[908, 384, 1545, 477], all=[1424, 626, 1594, 676], cols=[[79, 581], [593, 1075], [1087, 1597]], rows=[[698, 792], [803, 897]]),
 9:  dict(back=[20, 8, 207, 58],   go=[891, 383, 1450, 460], all=[1438, 612, 1608, 660], cols=[[64, 570], [589, 1084], [1104, 1611]], rows=[[682, 772], [790, 887]]),
 10: dict(back=[36, 8, 240, 62],   go=[911, 383, 1545, 477], all=[1424, 626, 1594, 676], cols=[[79, 582], [595, 1076], [1089, 1598]], rows=[[698, 792], [803, 897]]),
 11: dict(back=[36, 8, 240, 62],   go=[911, 383, 1545, 477], all=[1424, 626, 1594, 676], cols=[[79, 582], [595, 1076], [1089, 1598]], rows=[[698, 792], [803, 897]]),
 12: dict(back=[16, 4, 202, 58],   go=[893, 350, 1485, 439], all=[1398, 596, 1570, 648], cols=[[81, 582], [597, 1077], [1093, 1595]], rows=[[671, 769], [782, 880]]),
}
pct = lambda b: f'left:{b[0]/W*100:.2f}%;top:{b[1]/H*100:.2f}%;width:{(b[2]-b[0])/W*100:.2f}%;height:{(b[3]-b[1])/H*100:.2f}%'
files = {}
for e in (1, 2, 3):
    for i, v in enumerate(EXPR[e], 1):
        files[v[1].replace('’', "'")] = (f'expr_ep{e}_{i:02d}', v[2], v[0])
TPL = open(os.path.join(ROOT, 'tools', 'lesson_template.html'), encoding='utf-8').read()
for n in CARDS:
    p = POS[n]
    cards = []
    for k, en in enumerate(CARDS[n]):
        c, r = p['cols'][k % 3], p['rows'][k // 3]
        f = files.get(en, ('', '', ''))[0]
        cards.append(f'  <button class="at ex" style="{pct([c[0], r[0], c[1], r[1]])}" data-file="{f}" data-en="{html.escape(en)}" aria-label="{html.escape(en)} 듣기"></button>')
    allx = [(en, f, ko) for en, (f, ko, L) in files.items() if L == f'L{n}']
    rows = '\n'.join(f'      <button class="row" data-file="{f}" data-en="{html.escape(en)}"><span class="spk" aria-hidden="true"></span><span><b>{html.escape(en)}</b><small>{html.escape(ko)}</small></span></button>' for en, f, ko in allx)
    page = (TPL.replace('{{N}}', str(n)).replace('{{TITLE}}', TITLE[n]).replace('{{EP}}', str(EP[n]))
            .replace('{{BACK}}', pct(p['back'])).replace('{{GO}}', pct(p['go'])).replace('{{ALL}}', pct(p['all']))
            .replace('{{CARDS}}', '\n'.join(cards)).replace('{{ROWS}}', rows))
    d = os.path.join(ROOT, 's2', f'l{n}'); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page)
    print(n, 'cards', sum(1 for en in CARDS[n] if en in files), '/ 6 · 전체', len(allx))
