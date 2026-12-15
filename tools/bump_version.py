"""탐정 게임 파일을 고친 뒤 실행하면 버전 표시(?v=)를 새로 붙여서
학생 기기의 브라우저가 예전 파일(캐시) 대신 새 파일을 받게 해요.
사용: python3 tools/bump_version.py"""
import re, time, pathlib
V = time.strftime('%Y%m%d%H%M')
root = pathlib.Path(__file__).resolve().parent.parent / 'detective'
files = [root / 'game.html', *root.glob('js/*.js')]
pat = re.compile(r"""((?:href|src)=["']|from\s+['"]|import\(\s*[`'"])([^'"`?]+\.(?:css|js))(?:\?v=\w+)?""")
for f in files:
    s = f.read_text(encoding='utf-8')
    n = pat.sub(lambda m: m.group(1) + m.group(2) + ('?v=' + V if not m.group(2).startswith('http') else ''), s)
    if n != s: f.write_text(n, encoding='utf-8'); print('updated', f.name)
print('version', V)
