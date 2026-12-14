// 🔊 대사 재생 — audio 폴더에 mp3가 있으면 그 소리, 없으면 기기 목소리(TTS)로 읽어 줘요.
// AI 음성 파일을 나중에 넣기만 하면 코드 수정 없이 바뀌어요.
let muted = false;
try { muted = localStorage.getItem('english-muted') === '1'; } catch (e) {}
export function voiceMuted() { try { return localStorage.getItem('english-muted') === '1'; } catch (e) { return muted; } }

const missing = new Set();   // 없는 파일은 다시 시도하지 않아요
let cur = null, token = 0;

function pickVoice(lang) {
  const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
  if (lang === 'ko') return vs.find(v => /ko[-_]KR/i.test(v.lang) && /google|female|yuna|sun|heami|여/i.test(v.name)) || vs.find(v => /^ko/i.test(v.lang)) || null;
  return vs.find(v => /en[-_]US/i.test(v.lang) && /google|samantha|female|zira|aria|jenny/i.test(v.name)) || vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); }

export function stop() {
  token++;
  if (cur) { try { cur.pause(); } catch (e) {} cur = null; }
  try { speechSynthesis.cancel(); } catch (e) {}
}

function tts(text, { lang = 'en', pitch = 1, rate = 1 } = {}, my) {
  return new Promise(res => {
    if (!('speechSynthesis' in window)) return res(false);
    const u = new SpeechSynthesisUtterance(text.replace(/[‘’]/g, "'"));
    u.lang = lang === 'ko' ? 'ko-KR' : 'en-US';
    const v = pickVoice(lang); if (v) u.voice = v;
    u.pitch = pitch; u.rate = rate * (lang === 'en' ? 0.92 : 1);
    u.onend = () => res(true); u.onerror = () => res(false);
    const go = () => { if (my !== token) return res(false); speechSynthesis.speak(u); };
    if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(go, 90); } else go();
  });
}

// src: mp3 경로(없어도 됨) · text: 대신 읽을 글 · opt: {lang, pitch, rate}
export function play(src, text, opt = {}) {
  stop(); const my = token;
  if (voiceMuted()) return Promise.resolve(false);
  const rate = opt.rate || 1;
  if (!src || missing.has(src)) return tts(text, opt, my);
  return new Promise(res => {
    const a = new Audio(src); a.playbackRate = rate; a.preservesPitch = true; cur = a;
    let settled = false; const fin = v => { if (!settled) { settled = true; res(v); } };
    a.onended = () => fin(true);
    a.onerror = () => { missing.add(src); if (my !== token) return fin(false); tts(text, opt, my).then(fin); };
    a.play().catch(err => { if (err && err.name === 'NotAllowedError') fin(false); });
  });
}
