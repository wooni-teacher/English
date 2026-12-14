// 🎤 말하기 채점 — 학급 마을 '말하기 부스'와 같은 방식
// 브라우저 음성 인식(크롬·안드로이드)이 알아들은 말을 정답 문장과 비교해요.
// a/the 차이, 끝 s 빠짐, 비슷한 소리, 한두 글자 차이는 맞다고 봐요. 50% 이상이면 통과.
// 목소리는 저장하지 않아요 (글자로 바뀐 결과만 이 화면에서 비교).

export const PASS = 0.5;
export const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;

const CONT = [[/\bit's\b/g, 'it is'], [/\bwhat's\b/g, 'what is'], [/\bhe's\b/g, 'he is'], [/\bshe's\b/g, 'she is'], [/\bthey're\b/g, 'they are'], [/\blet's\b/g, 'let us'], [/\bthat's\b/g, 'that is'], [/\bi'm\b/g, 'i am'], [/\bdon't\b/g, 'do not'], [/\bcan't\b/g, 'cannot'], [/\bthere's\b/g, 'there is'], [/\byou're\b/g, 'you are'], [/\bi'll\b/g, 'i will'], [/\bt-shirt\b/g, 't shirt'], [/\bice-skating\b/g, 'ice skating'], [/\bok\b/g, 'okay']];
const N1 = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const N10 = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
function numW(n) { n = Math.floor(n); if (n < 20) return N1[n]; if (n < 100) return N10[Math.floor(n / 10)] + (n % 10 ? ' ' + N1[n % 10] : ''); if (n < 1000) return N1[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numW(n % 100) : ''); if (n < 1e6) return numW(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numW(n % 1000) : ''); return String(n); }
function numTok(w) { if (!/^\d+$/.test(w) || w.length > 7) return w; const m = /^(\d*00)1$/.exec(w); if (m && +m[1] >= 100) return numW(+m[1]) + ' won'; return numW(+w); }
export function norm(t) {
  let s = String(t || '').toLowerCase().replace(/[’`]/g, "'");
  for (const [re, v] of CONT) s = s.replace(re, v);
  s = s.replace(/(\d),(?=\d{3})/g, '$1').replace(/\$\s*(\d+)/g, '$1 dollars').replace(/₩\s*(\d+)/g, '$1 won').replace(/(\d+)\s*원/g, '$1 won');
  return s.replace(/[^a-z0-9' ]+/g, ' ').replace(/'/g, '').split(/\s+/).filter(Boolean).map(numTok).join(' ').split(' ').filter(Boolean);
}
function lev(a, b) { const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9; let p = [...Array(n + 1).keys()]; for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
const SAME = [['won', 'one'], ['won', 'want'], ['a', 'the'], ['an', 'a'], ['these', 'this'], ['those', 'these'], ['he', 'she'], ['is', 'was'], ['are', 'were'], ['to', 'two'], ['too', 'to'], ['for', 'four'], ['right', 'write'], ['see', 'sea'], ['there', 'their'], ['were', 'where'], ['ok', 'okay'], ['pot', 'pod'], ['cap', 'cup']];
function sim(a, b) {
  if (a === b) return true;
  const st = w => w.replace(/(es|s|ed|d)$/, '');
  if (a.length > 2 && b.length > 2 && st(a) === st(b)) return true;
  if (SAME.some(([x, y]) => (a === x && b === y) || (a === y && b === x))) return true;
  const L = Math.max(a.length, b.length); return L >= 3 && lev(a, b) <= (L >= 7 ? 2 : 1);
}
// 정답 단어마다 맞음/놓침 (LCS)
export function match(target, heard) {
  const T = norm(target), H = norm(heard), n = T.length, m = H.length;
  const D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = sim(T[i], H[j]) ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  const ok = new Array(n).fill(false); let i = 0, j = 0;
  while (i < n && j < m) { if (sim(T[i], H[j])) { ok[i] = true; i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
  return { T, ok, sc: n ? ok.filter(Boolean).length / n : 0 };
}
// 여러 정답 문장 중 가장 잘 맞는 것
export function best(targets, alts) {
  let b = null;
  for (const t of [].concat(targets)) for (const h of alts) { const M = match(t, h); if (!b || M.sc > b.sc) b = { ...M, target: t, heard: h }; }
  return b;
}

// 🎤 마이크 권한: 처음 한 번 받아 두면 크롬이 매번 묻지 않아요
let micOk = false;
export function inWebview() { return /; wv\)|KAKAOTALK|NAVER\(|Line\/|Instagram|FBAN|FBAV|BAND\//i.test(navigator.userAgent); }
export async function micReady() {
  if (micOk) return { ok: true };
  if (inWebview()) return { ok: false, why: 'webview' };
  try { const p = await navigator.permissions?.query({ name: 'microphone' }); if (p?.state === 'granted') { micOk = true; return { ok: true }; } if (p?.state === 'denied') return { ok: false, why: 'denied' }; } catch (e) {}
  try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); st.getTracks().forEach(t => t.stop()); micOk = true; return { ok: true }; }
  catch (e) { return { ok: false, why: e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'denied' : 'nomic' }; }
}
export const MIC_HELP = {
  denied: ['🎤 마이크가 막혀 있어요', '① 주소창 왼쪽 🔒(또는 ⓘ)을 눌러요', '② 「권한」 또는 「사이트 설정」 → 「마이크」 → 「허용」', '③ 화면을 새로고침해요'],
  webview: ['📱 앱 안에서 열려 있어요', '카카오톡·네이버·밴드 앱 안에서는 마이크를 쓸 수 없어요', '오른쪽 위 ⋮ → 「다른 브라우저로 열기」 → 「Chrome」'],
  service: ['🗣️ 음성 인식을 쓸 수 없어요', 'Chrome(크롬)에서 열었는지 확인해요 (삼성 인터넷은 안 돼요)', 'Play 스토어에서 「Google」 앱과 「Chrome」을 업데이트해요'],
  nomic: ['🎤 마이크를 찾지 못했어요', '다른 앱이 마이크를 쓰고 있으면 닫아요', '화면을 새로고침해요'],
  network: ['📡 인터넷이 연결돼야 음성 인식이 돼요'],
  nosupport: ['🗣️ 이 브라우저는 음성 인식이 안 돼요', 'Chrome(크롬)에서 열어 주세요', '안 되면 선생님께 확인을 받아요'],
};

// 한 번 듣기: resolve({ alts:[...] }) 또는 { error }
export function listen() {
  return new Promise(async resolve => {
    if (!SpeechRec) return resolve({ error: 'nosupport' });
    const m = await micReady(); if (!m.ok) return resolve({ error: m.why });
    try { speechSynthesis.cancel(); } catch (e) {}
    const r = new SpeechRec(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    let done = false; const fin = v => { if (!done) { done = true; resolve(v); } };
    r.onresult = e => fin({ alts: [...(e.results[0] || [])].map(a => a.transcript) });
    r.onerror = e => { const k = e.error; if (k === 'not-allowed') { micOk = false; fin({ error: 'denied' }); } else if (k === 'service-not-allowed') fin({ error: 'service' }); else if (k === 'audio-capture') fin({ error: 'nomic' }); else if (k === 'network') fin({ error: 'network' }); else fin({ error: 'nospeech' }); };
    r.onend = () => fin({ error: 'nospeech' });
    listen.stop = () => { try { r.stop(); } catch (e) {} };
    try { r.start(); } catch (e) { fin({ error: 'nospeech' }); }
  });
}
