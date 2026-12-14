# Lesson 페이지(s2/l7 ~ s2/l12) 만들기: python3 tools/gen_lessons.py
import os, sys, html
sys.path.insert(0, os.path.dirname(__file__))
from script_data import EXPR
ROOT = os.path.join(os.path.dirname(__file__), '..')
L = {
 7: ('지난 일 말하기', '방학에 한 일을 묻고 답해요. 과거의 일은 went, saw, rode처럼 모양이 바뀌어요.', '🏖️', 1),
 8: ('생김새 말하기', '사람의 머리 모양, 눈, 옷차림을 영어로 말해요.', '👓', 1),
 9: ('길 묻고 답하기', '가고 싶은 곳이 어디인지 묻고, 길을 안내해요.', '🧭', 2),
 10: ('물건 값 묻고 사기', '물건 값을 묻고, 사이즈를 말하고, 물건을 사요.', '🛍️', 2),
 11: ('집 안에 있는 것 말하기', '방에 무엇이 있는지 묻고 There is / There are로 답해요.', '🏠', 3),
 12: ('하고 싶은 일 말하기', '하고 싶은 일을 묻고, Let\'s로 함께 하자고 제안해요.', '⛺', 3),
}
EPT = {1: '축제 뒤에 사라진 목소리', 2: '쉿 박사를 쫓아라', 3: '조용한 집의 비밀'}
TPL = open(os.path.join(ROOT, 'tools', 'lesson_template.html'), encoding='utf-8').read()
for n, (title, lead, deco, ep) in L.items():
    exprs = [(en, d['ko'], d['file']) for en, d in ((k, {'ko': v[2], 'file': f'expr_ep{e}_{i:02d}'}) for e in (1, 2, 3) for i, v in enumerate(EXPR[e], 1) for k in [v[1]] if v[0] == f'L{n}')]
    rows = '\n'.join(f'      <button class="ex" data-file="{f}" data-en="{html.escape(en)}"><span class="en">🔊 {html.escape(en)}</span><span class="ko">{html.escape(ko)}</span></button>' for en, ko, f in exprs)
    page = (TPL.replace('{{N}}', str(n)).replace('{{TITLE}}', title).replace('{{LEAD}}', lead).replace('{{DECO}}', deco)
            .replace('{{EP}}', str(ep)).replace('{{EPTITLE}}', EPT[ep]).replace('{{PAIR}}', {1: '7·8', 2: '9·10', 3: '11·12'}[ep]).replace('{{EXPRS}}', rows))
    d = os.path.join(ROOT, 's2', f'l{n}'); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page)
    print(n, len(exprs))
