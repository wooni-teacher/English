// 영어 탐정 사무소 — 방탈출 공통 엔진 (1~3탄이 같은 화면을 써요)
import { sfx, unlockAudio, isMuted, setMuted } from '../../shared/sfx.js?v=202612151457';
import { play, stop as stopVoice } from '../../shared/voice.js?v=202612151457';
import * as SPK from '../../shared/speak.js?v=202612151457';
import { get, set, isTester } from '../../shared/store.js?v=202612151457';
import { SCRIPT, EXPR } from '../data/script.js?v=202612151457';
import { initExplore, showExplore, leaveExplore, exploreHint, refreshExplore } from './explore.js?v=202612151457';

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const EP = Math.min(3, Math.max(1, parseInt(new URLSearchParams(location.search).get('ep')) || 1));
const TESTER = isTester();

/* ---------------- 인물 (목소리 파일이 없을 때 쓰는 기기 목소리 높낮이 포함) ---------------- */
export const PEOPLE = {
  det:   { name: '견습 탐정', lang: 'ko', emoji: '🧒' },
  hiro:  { name: '히로', pic: 'char/hiro', emoji: '🦎', lang: 'ko', pitch: 1.7, rate: 1.08 },
  emma:  { name: 'Emma', pic: 'char/emma', emoji: '👧', lang: 'en', pitch: 1.45 },
  rose:  { name: 'Grandma Rose', pic: 'char/rose', emoji: '👵', lang: 'en', pitch: 0.95, rate: 0.85 },
  tom:   { name: 'Tom', pic: 'char/tom', emoji: '👦', lang: 'en', pitch: 1.35 },
  ben:   { name: 'Officer Ben', pic: 'char/ben', emoji: '👮', lang: 'en', pitch: 0.8 },
  max:   { name: 'Max', pic: 'char/max', emoji: '🎩', lang: 'en', pitch: 0.9 },
  lily:  { name: 'Lily', pic: 'char/lily', emoji: '📷', lang: 'en', pitch: 1.2 },
  leo:   { name: 'Leo', pic: 'char/leo', emoji: '🧒', lang: 'en', pitch: 1.65 },
  jake:  { name: 'Jake', pic: 'char/jake', emoji: '🚴', lang: 'en', pitch: 1.0 },
  lopez: { name: 'Ms. Lopez', pic: 'char/lopez', emoji: '👩', lang: 'en', pitch: 1.15 },
  lee:   { name: 'Mr. Lee', pic: 'char/lee', emoji: '👨', lang: 'en', pitch: 0.8, rate: 0.9 },
  shush: { name: 'Dr. Shush', pic: 'char/shush_cap', emoji: '🤫', lang: 'en', pitch: 0.7, rate: 0.85 },
  sam:   { name: 'Sam', pic: 'char/sam', emoji: '🧑', lang: 'en', pitch: 0.75, rate: 0.85 },
  narr:  { name: '', emoji: '' },
};
const LV = { 1: { name: '견습 탐정', badge: '🥉', hints: Infinity }, 2: { name: '정식 탐정', badge: '🥈', hints: 3 }, 3: { name: '수석 탐정', badge: '🥇', hints: 1 } };

/* ---------------- 그림: img 폴더에 파일이 있으면 그 그림, 없으면 임시 그림 ---------------- */
const EXT = ['webp', 'png', 'jpg'];
const found = {};   // path → 'webp' | 'png' | 'jpg' | null
function probe(path) {
  if (path in found) return Promise.resolve(found[path]);
  return new Promise(res => {
    let i = 0;
    const next = () => {
      if (i >= EXT.length) { found[path] = null; return res(null); }
      const ext = EXT[i++], im = new Image();
      im.onload = () => { found[path] = ext; res(ext); }; im.onerror = next; im.src = `../img/${path}.${ext}`;
    };
    next();
  });
}
function fillPic(el, path, emoji = '❔') {
  if (!el) return;
  const list = [].concat(path || []).filter(Boolean), key = list.join('|');
  if (el.dataset.cur === key && el.querySelector('img')) return;
  if (!list.length) { el.innerHTML = `<i class="ph">${emoji}</i>`; return; }
  el.innerHTML = `<i class="ph loading"></i>`;
  el.dataset.cur = key;
  (async () => { for (const p of list) { const ext = await probe(p); if (ext) { if (el.dataset.cur === key) el.innerHTML = `<img src="../img/${p}.${ext}" alt="">`; return; } } if (el.dataset.cur === key) el.innerHTML = `<i class="ph">${emoji}</i>`; })();
}
function fillBg(el, bg, onArt) {
  // bg: { img, emoji, label, tone }
  el.innerHTML = `<div class="ph-bg tone-${bg.tone || 'day'}"><span class="ph-emo">${bg.emoji || ''}</span><span class="ph-label">${esc(bg.label || '')}</span><span class="ph-file">그림 자리: img/${esc(bg.img || '')}</span></div>`;
  el.dataset.cur = bg.img || '';
  if (bg.img) probe(bg.img).then(ext => { if (ext && el.dataset.cur === bg.img) { el.innerHTML = `<img src="../img/${bg.img}.${ext}" alt="">`; onArt && onArt(); } });
}
function initPics(root = document) { root.querySelectorAll('[data-pic]').forEach(el => fillPic(el, el.dataset.pic, el.dataset.emoji)); }

/* ---------------- 저장 (이 기기에만) ---------------- */
const KEY = `english-detective-ep${EP}-v1`;
function fresh() { return { level: 0, room: 0, step: 0, pieces: 0, clues: [], marks: {}, intro: {}, hintsUsed: {}, hints: 0, speakOk: 0, learned: [], elapsed: 0, prologue: false, done: false }; }
let S = fresh();
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') return Object.assign(fresh(), s); } catch (e) {} return null; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const avatar = () => get('avatar', 'f');

/* ---------------- 대사 ---------------- */
let D = null;   // 이번 탄 데이터
function line(ref) {
  if (typeof ref === 'number') return { ...SCRIPT[EP][ref - 1], folder: `ep${EP}` };
  if (typeof ref === 'string' && ref[0] === 'c') return { ...SCRIPT.common[+ref.slice(1) - 1], folder: 'common' };
  return ref;   // 직접 쓴 짧은 안내 (음성 없음)
}
function audioOf(L) {
  if (!L.file) return null;
  return `../audio/${L.folder}/${L.file}${L.who === 'det' ? '_' + avatar() : ''}.mp3`;
}
function personOf(who) {
  if (who === 'det') { const a = avatar(); return { ...PEOPLE.det, pic: 'char/det_' + a, emoji: a === 'm' ? '🧒' : '👧', pitch: a === 'm' ? 1.35 : 1.6, rate: 1.05 }; }
  return PEOPLE[who] || PEOPLE.narr;
}
function voiceLine(L, rate = 1) {
  const p = personOf(L.who);
  if (p.lang !== 'en') return Promise.resolve();   // 한국어 대사는 자막만 (음성 없음)
  if (!L.file && !L.voice) return Promise.resolve();
  return play(audioOf(L), L.text, { lang: p.lang || 'ko', pitch: p.pitch || 1, rate: (p.rate || 1) * rate });
}
function noteLearned(text) { if (EXPR[text] && !S.learned.includes(text)) { S.learned.push(text); save(); } }

let dlgResolve = null, dlgLine = null;
function showLine(L) {
  return new Promise(resolve => {
    const p = personOf(L.who), en = p.lang === 'en';
    const happy = current === 'scr-room' && room() && room().npc === L.who && !npcMuted();
    fillPic($('dlg-pic'), happy ? [p.pic + '_happy', p.pic] : p.pic, p.emoji);
    document.querySelector('#dialog .portrait').classList.toggle('empty', !p.emoji);
    $('dlg-name').textContent = p.name; $('dlg-name').style.display = p.name ? '' : 'none';
    $('dlg-text').textContent = L.text; $('dlg-text').classList.toggle('en', en);
    const lv = S.level || 1;
    const sub = en ? L.sub || '' : '';
    $('dlg-sub').textContent = sub;
    $('dlg-sub').classList.toggle('hidden', !sub || lv !== 1);
    $('dlg-ko').classList.toggle('hidden', !sub || lv !== 2);
    $('dlg-say').classList.toggle('hidden', !en || (!L.file && !L.voice));
    $('dialog').classList.remove('hidden');
    $('dialog').classList.remove('pop'); void $('dialog').offsetWidth; $('dialog').classList.add('pop');
    dlgLine = L; dlgResolve = resolve;
    if (en) { const t = L.text.replace(/^.*?\? /, ''); noteLearned(L.text); noteLearned(t); }
    voiceLine(L);
  });
}
function dialogTap(e) {
  if (e.target.closest('#dlg-say') || e.target.closest('#dlg-ko')) return;
  if (dlgResolve) { const r = dlgResolve; dlgResolve = null; stopVoice(); sfx.tap(); r(); }
}
async function say(refs) {
  for (const ref of [].concat(refs || [])) await showLine(line(ref));
  $('dialog').classList.add('hidden'); dlgLine = null;
}
const hiro = text => say([{ who: 'hiro', text }]);

/* ---------------- 화면 전환 · 알림 ---------------- */
let current = 'scr-title';
async function go(id, setup) {
  sfx.whoosh();
  $('fade').classList.add('on'); await wait(380);
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  current = id;
  if (setup) await setup();
  await wait(60); $('fade').classList.remove('on'); await wait(320);
}
let toastT = 0;
function toast(msg, ms = 2400) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), ms); }

/* ---------------- 시간 ---------------- */
const fmt = sec => { sec = Math.max(0, Math.floor(sec)); return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; };
setInterval(() => {
  if (!['scr-map', 'scr-room', 'scr-explore'].includes(current) || S.done || document.hidden) return;
  S.elapsed++;
  document.querySelectorAll('.t-left').forEach(el => el.textContent = fmt(40 * 60 - S.elapsed));
  if (S.elapsed % 5 === 0) save();
}, 1000);
function renderPieces() {
  const html = '🎵 ' + Array.from({ length: 5 }, (_, i) => `<i class="pc ${i < S.pieces ? 'on' : ''}"></i>`).join('');
  $('map-pieces').innerHTML = html; $('room-pieces').innerHTML = html; $('ex-pieces').innerHTML = html;
}

/* ---------------- 난이도 ---------------- */
function pickLevel() {
  return new Promise(res => {
    $('level').classList.remove('hidden');
    document.querySelectorAll('.lv-card').forEach(c => c.onclick = () => {
      sfx.event(); S.level = +c.dataset.lv; save(); $('level').classList.add('hidden');
      res(S.level);
    });
  });
}

/* ---------------- 지도 ---------------- */
async function toMap() {
  if (D.explore) return showExplore(S.scene);
  await go('scr-map', () => {
    fillBg($('map-bg'), D.map.bg);
    $('map-title').textContent = '📍 ' + D.map.title;
    renderPieces(); renderPins();
  });
  if (!S.mapIntro) { S.mapIntro = true; save(); await hiro(`지도에서 빛나는 곳을 눌러 들어가요. ${D.rooms[0].name}부터 시작해요!`); }
}
function renderPins() {
  const pts = D.rooms.map(r => r.pin);
  $('map-path').innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts.map(p => p.join(',')).join(' ')}" /></svg>`;
  $('map-pins').innerHTML = D.rooms.map((r, i) => {
    const open = TESTER || i <= S.room, solved = i < S.room, now = i === S.room;
    return `<button class="pin ${open ? '' : 'locked'} ${solved ? 'solved' : ''} ${now ? 'now' : ''}" style="left:${r.pin[0]}%;top:${r.pin[1]}%" data-i="${i}">
      <span class="pin-emo">${solved ? '✅' : open ? r.emoji : '🔒'}</span><span class="pin-lab">${i + 1}. ${esc(r.name)}</span></button>`;
  }).join('');
  $('map-pins').querySelectorAll('.pin').forEach(b => b.onclick = () => {
    unlockAudio(); const i = +b.dataset.i;
    if (b.classList.contains('locked')) { sfx.wrong(); hiro(`아직 잠겨 있어요. 먼저 ${i}번 ${D.rooms[i - 1].name}의 목소리 조각을 찾아요!`); return; }
    sfx.tap(); enterRoom(i);
  });
}

/* ---------------- 방 ---------------- */
let RI = 0;
const room = () => D.rooms[RI];
const roomStep = () => (RI < S.room ? room().steps.length : RI === S.room ? S.step : 0);
async function enterRoom(i) {
  leaveExplore();
  RI = i; const r = room();
  if (TESTER && i > S.room) { S.room = i; S.step = 0; save(); }
  await go('scr-room', () => {
    fillBg($('room-bg'), r.bg);
    $('room-loc').innerHTML = `<span class="pin-dot">📍</span>${i + 1}. ${esc(r.name)}`;
    const npc = $('room-npc');
    if (r.npc) { $('room-npc-name').textContent = personOf(r.npc).name; npc.style.left = (r.npcX || 50) + '%'; npc.classList.remove('hidden'); paintNpc(); }
    else npc.classList.add('hidden');
    renderPieces(); renderSteps();
  });
  if (!S.intro[i]) { S.intro[i] = true; save(); await say(r.intro); }
}
function renderSteps() {
  const r = room(), k = roomStep();
  $('m-steps').innerHTML = r.steps.map((s, j) => `<span class="ms ${j < k ? 'done' : j === k ? 'now' : ''}">${j < k ? '✔' : KIND[s.type]?.icon || '❔'} ${esc(s.title || KIND[s.type]?.name || '')}</span>`).join('');
  const all = k >= r.steps.length;
  $('m-go').textContent = all ? '✅ 이 방은 해결했어요' : `▶ 미션 ${k + 1} / ${r.steps.length}: ${r.steps[k].title || KIND[r.steps[k].type].name}`;
  $('m-go').disabled = all;
  paintNpc();
}
const npcMuted = () => { const r = room(); return !!r.mute && roomStep() < (r.unmuteAt ?? 1); };
function paintNpc() {
  const r = room(); if (!r || !r.npc) return;
  const p = personOf(r.npc), muted = npcMuted();
  $('room-npc').classList.toggle('mute', muted);
  fillPic($('room-npc-pic'), muted ? p.pic : [p.pic + '_happy', p.pic], p.emoji);
}
async function runCurrent() {
  const r = room(); if (RI !== S.room && !TESTER) return;
  const k = roomStep(); const st = r.steps[k]; if (!st) return;
  if (st.before) await say(st.before);
  const ok = await openMission(st);
  if (!ok) return;
  if (st.type === 'speak') S.speakOk++;
  S.step = k + 1; save(); renderSteps(); refreshExplore();
  if (st.after) await say(st.after);
  if (S.step >= r.steps.length) await solveRoom();
}
async function solveRoom() {
  const r = room();
  S.pieces = Math.min(5, S.pieces + 1); S.room = RI + 1; S.step = 0; save(); renderPieces();
  sfx.fanfare();
  await pieceFx();
  if (r.done) await say(r.done);
  for (const c of r.clues || []) await getClue(c);
  if (S.room >= D.rooms.length) return playEnding();
  toast(D.explore ? '🧭 에코 타운에 새로운 길이 열렸어요!' : '🗺️ 지도에 다음 장소가 열렸어요!');
  await toMap();
}
function pieceFx() {
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'piece-fx'; d.innerHTML = `<div class="pf-star">🎵</div><div class="pf-txt">목소리 조각 ${S.pieces} / 5</div>`;
    document.body.append(d); setTimeout(() => { d.remove(); res(); }, 1700);
  });
}
function getClue(id) {
  if (!S.clues.includes(id)) { S.clues.push(id); save(); }
  const c = D.clues[id];
  return new Promise(res => {
    sfx.event();
    showOverlayCard(`<div class="cp-head">단서 획득!</div><div class="cp-pic pic big" id="cp-pic"></div><div class="cp-name">${esc(c.name)}</div><div class="cp-text">${esc(c.text)}</div><div class="cp-tap">눌러서 닫기</div>`, () => res());
    fillPic($('cp-pic'), c.img, c.emoji);
  });
}
function showOverlayCard(html, onClose) {
  const ov = document.createElement('div'); ov.className = 'overlay cardpop'; ov.innerHTML = `<div class="cp-box">${html}</div>`;
  document.getElementById('game').append(ov);
  setTimeout(() => ov.onclick = () => { ov.remove(); sfx.tap(); onClose && onClose(); }, 350);
}

/* ---------------- 힌트 ---------------- */
async function roomHint() {
  if (current === 'scr-explore') return exploreHint();
  if (current !== 'scr-room') { const r = D.rooms[Math.min(S.room, D.rooms.length - 1)]; return hiro(`지금은 ${S.room + 1}번 ${r.name}에 갈 차례예요. 지도에서 빛나는 곳을 눌러요!`); }
  const r = room(), k = roomStep();
  if (k >= r.steps.length) return hiro(`이 방은 이미 해결했어요! ${D.explore ? '밖으로' : '지도로'} 나가서 다음 장소로 가요.`);
  const st = r.steps[k], max = LV[S.level || 1].hints, used = S.hintsUsed[RI] || 0;
  if (used >= max) { return say(['c8']); }
  const list = [].concat(st.hint || [], r.hints || []);
  const lvKey = `${RI}-${k}`; S.hintLv = S.hintLv || {}; const n = S.hintLv[lvKey] || 0;
  const text = list[Math.min(n, list.length - 1)] || '대사를 다시 들어 보면 답이 숨어 있어요!';
  S.hintLv[lvKey] = n + 1; S.hintsUsed[RI] = used + 1; S.hints++; save();
  const left = max === Infinity ? '' : ` (남은 힌트 ${max - used - 1}번)`;
  return hiro(`💡 ${text}${left}`);
}

/* ---------------- 단색 아이콘 ---------------- */
const ICON = {
  play: '<svg class="ic" width="20" height="20" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  sound: '<svg class="ic" width="20" height="20" viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  mic: '<svg class="ic" width="20" height="20" viewBox="0 0 24 24"><rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>',
  slow: '<svg class="ic" width="20" height="20" viewBox="0 0 24 24"><path d="M3 16.5h15a3 3 0 0 0 3-3v-1"/><path d="M6 16.5a6 6 0 0 1 12 0"/><circle cx="20" cy="10" r="1.4"/></svg>',
  undo: '<svg class="ic" width="20" height="20" viewBox="0 0 24 24"><path d="M9 7L4.5 11.5 9 16"/><path d="M5 11.5h9a5 5 0 0 1 0 10h-2"/></svg>',
};
window.__ICON = ICON;

/* ---------------- 미션 ---------------- */
const KIND = {
  choose: { icon: '🎧', name: '듣고 고르기' }, speak: { icon: '🎤', name: '말하기 주문' }, order: { icon: '✍️', name: '문장 만들기' },
  spell: { icon: '🔤', name: '철자 맞추기' }, fill: { icon: '✍️', name: '빈칸 채우기' }, match: { icon: '🔗', name: '짝 맞추기' },
  montage: { icon: '🖼️', name: '몽타주' }, route: { icon: '🧭', name: '길 찾기' }, keypad: { icon: '🔢', name: '금고 열기' }, suspect: { icon: '🕵️', name: '용의자 판정' },
};
let M = null;   // 현재 미션 { st, resolve }
function openMission(st) {
  return new Promise(resolve => {
    M = { st, resolve, fails: 0 };
    sfx.page();
    $('m-kind').textContent = `수사 기록  ${String(RI + 1).padStart(2, '0')}-${roomStep() + 1}  /  ${KIND[st.type].name}`;
    $('m-title').textContent = st.title || '';
    $('m-q').innerHTML = st.q ? `<strong>${esc(st.q)}</strong>` : ''; $('m-foot').innerHTML = '';
    $('mission').classList.remove('hidden');
    $('m-box').className = 'm-box k-' + st.type;
    MISSION[st.type](st);
    hoistListen();
  });
}
// 듣기 버튼은 문제 문장 옆(제목 줄)으로 올려요
function hoistListen() {
  const body = $('m-body'), q = $('m-q'); if (!body || !q) return;
  const ml = body.querySelector('.m-listen');
  if (!ml) return;
  q.querySelectorAll('.listen').forEach(b => b.remove());
  [...ml.children].forEach(c => q.append(c)); ml.remove();
  q.classList.toggle('has-play', !!q.querySelector('.listen'));
  bindPlay(q);   // 옮긴 버튼에도 재생 기능을 붙여요
}
function status(msg, cls = '') { const el = $('m-status'); if (el) { el.textContent = msg; el.className = 'm-status ' + cls; } }
function closeMission(ok) { stopVoice(); SPK.listen.stop && SPK.listen.stop(); $('mission').classList.add('hidden'); const r = M && M.resolve; M = null; r && r(ok); }
function wrong(msg) {
  sfx.wrong(); const b = $('m-box'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
  if (M) M.fails++;
  const t = msg || '아깝다! 한 번 더 생각해 봐요. 막히면 히로 힌트!';
  status(t, 'no'); toast(t);
}
async function pass(msg = '맞았어요!') {
  sfx.unlock(); const b = $('m-box'); b.classList.remove('unlocked'); void b.offsetWidth; b.classList.add('unlocked');
  status(msg, 'ok'); toast('✨ ' + msg, 1400);
  await wait(900); closeMission(true);
}
function foot(extra = '', msg = '') {
  const old = $('m-status'), keep = old && old.textContent && !msg ? [old.textContent, old.className] : null;
  $('m-foot').innerHTML = `<button class="m-hint" data-hint><img src="../img/cast/hiro.webp" alt="">히로 힌트</button><span class="m-status" id="m-status" aria-live="polite">${esc(msg)}</span>${TESTER ? '<button class="btn ghost" data-tpass>🧪 통과</button>' : ''}<span class="m-acts">${extra}</span>`;
  if (keep) { $('m-status').textContent = keep[0]; $('m-status').className = keep[1]; }
  hoistListen(); initPics($('m-body'));
  $('m-foot').querySelector('[data-hint]').onclick = async () => { sfx.tap(); $('mission').classList.add('hidden'); await roomHint(); $('mission').classList.remove('hidden'); };
  const t = $('m-foot').querySelector('[data-tpass]'); if (t) t.onclick = () => pass('테스터 통과');
}
function playBtn(refs, label = '다시 듣기') {
  label = label.replace(/^[^\p{L}\p{N}]+/u, '').trim();
  return `<button class="btn listen" data-play='${JSON.stringify([].concat(refs))}'>${ICON.play}<span class="pl">${label}</span></button>`;
}
function bindPlay(root) {
  root.querySelectorAll('[data-play]').forEach(b => b.onclick = async () => {
    unlockAudio(); sfx.tap(); const refs = JSON.parse(b.dataset.play); b.classList.add('playing');
    const pl = b.querySelector('.pl'); if (pl) { pl.dataset.lab = pl.dataset.lab || pl.textContent; pl.textContent = '재생 중…'; }
    for (const r of refs) { const L = line(r); await voiceLine(L); await wait(250); }
    b.classList.remove('playing'); if (pl) pl.textContent = '다시 듣기';
  });
  root.querySelectorAll('[data-say]').forEach(b => b.onclick = () => { unlockAudio(); sayExpr(b.dataset.say, b.dataset.slow ? 0.6 : 1); });
}
// 대본에 녹음된 같은 문장이 있으면 그 인물 목소리로 (예: Emma의 대사)
const LINE_BY_TEXT = {};
for (const [k, list] of Object.entries(SCRIPT)) for (const L of list || []) if (L.file && L.text && !/[가-힣]/.test(L.text)) LINE_BY_TEXT[L.text.trim()] = { ...L, folder: k === 'common' ? 'common' : `ep${k}` };
function sayLine(text) {
  const L = LINE_BY_TEXT[String(text).trim()];
  if (L) { const p = personOf(L.who); return play(audioOf(L), L.text, { lang: 'en', pitch: p.pitch || 1, rate: p.rate || 1 }); }
  if (EXPR[text]) return sayExpr(text);
  // 녹음이 없는 문장은 기계 음성으로 읽지 않아요 (목소리가 섞이지 않게)
  return Promise.resolve(false);
}
function slugOf(t) { return String(t).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); }
function sayExpr(text, rate = 1) {
  const e = EXPR[text];
  return play(e ? `../audio/expr/${e.file}.mp3` : null, text, { lang: 'en', rate });
}
const lv = () => S.level || 1;
const tokens = s => s.split(/\s+/).filter(Boolean);
const clean = s => s.toLowerCase().replace(/[.,!?’']/g, m => (m === '’' ? "'" : m)).replace(/[.,!?]/g, '').replace(/\s+/g, ' ').trim();

const MISSION = {
  /* 🎧 듣고 고르기 */
  choose(st) {
    const opts = st.opts.map((o, i) => ({ ...o, i }));
    const list = st.keep ? opts : shuffle(opts);
    const allImg = list.every(o => o.img);   // 몇 개만 그림이면 답이 드러나니 모두 글로
    const isEn = t => /[a-z]/i.test(t) && !/[가-힣]/.test(t);
    const label = o => { const [a, b] = String(o.t).split(' · '); return `<span class="o-t ${isEn(a) ? 'en' : ''}">${esc(a)}</span>${b ? `<em>${esc(b)}</em>` : ''}`; };
    $('m-body').innerHTML = `${st.pic || ''}${st.play ? `<div class="m-listen">${playBtn(st.play, '대사 듣기')}</div>` : ''}
      <div class="opts ${allImg ? 'cards' : 'words'} ${list.length > 4 ? 'many' : ''}">${list.map(o => `<button class="opt" data-i="${o.i}" aria-pressed="false">${allImg ? `<span class="pic photo" data-pic="${o.img}" data-emoji=""></span>` : ''}${label(o)}${o.ko && lv() === 1 ? `<small>${esc(o.ko)}</small>` : ''}</button>`).join('')}</div>`;
    foot(`<button class="btn teal" data-ok disabled>답 확인</button>`, allImg ? '사진 한 장을 골라 보세요.' : '알맞은 것을 하나 골라 보세요.');
    bindPlay($('m-body')); initPics($('m-body'));
    if (st.play && st.autoplay !== false) setTimeout(() => $('m-box').querySelector('[data-play]')?.click(), 350);
    let sel = null; const ok = $('m-foot').querySelector('[data-ok]');
    $('m-body').querySelectorAll('.opt').forEach(b => b.onclick = () => {
      sfx.tap(); sel = b;
      $('m-body').querySelectorAll('.opt').forEach(a => { a.classList.toggle('chosen', a === b); a.classList.remove('no'); a.setAttribute('aria-pressed', a === b); });
      ok.disabled = false; status(b.innerText.replace(/\s+/g, ' ').trim());
    });
    ok.onclick = () => {
      if (!sel) return; stopVoice();
      if (+sel.dataset.i === st.a) { sel.classList.add('ok'); ok.disabled = true; pass(st.ok || '맞았어요!'); }
      else { sel.classList.remove('chosen'); sel.classList.add('no'); ok.disabled = true; sel = null; wrong(st.no); }
    };
  },

  /* 🎤 말하기 주문 */
  speak(st) {
    const targets = [].concat(st.say), main = targets[0], L = lv();
    const ko = st.ko || EXPR[main]?.ko || '';
    const words = tokens(main);
    const shown = L === 1 ? `<div class="sp-target en">${esc(main)}</div>${ko ? `<div class="sp-ko">${esc(ko)}</div>` : ''}`
      : L === 2 ? `<div class="sp-situ">${esc(st.situ || ko)}</div><div class="sp-target en hintline">${words.map((w, i) => i === 0 ? esc(w) : '<u>' + '&nbsp;'.repeat(Math.max(2, w.replace(/[^a-z]/gi, '').length)) + '</u>').join(' ')}</div>`
      : `<div class="sp-situ">${esc(st.situ || ko)}</div><div class="sp-target en hintline">🔒 문장을 떠올려 말해요</div>`;
    let listens = 0;
    $('m-body').innerHTML = `${shown}
      <div class="sp-tools">${L === 3 ? `<button class="btn listen" data-once>${ICON.sound}<span>한 번 듣기 (1번)</span></button>` : `<button class="btn listen" data-say="${esc(main)}">${ICON.sound}<span>원어민 발음</span></button><button class="btn listen" data-say="${esc(main)}" data-slow="1">${ICON.slow}<span>천천히 듣기</span></button>`}</div>
      <button class="mic" id="sp-mic"><span class="mic-ic">${ICON.mic}</span><span class="mic-t">눌러서 말하기</span></button>
      <div class="sp-res" id="sp-res"></div>`;
    bindPlay($('m-body'));
    const once = $('m-body').querySelector('[data-once]');
    if (once) once.onclick = () => { if (listens >= 1) { toast('수석 탐정은 한 번만 들을 수 있어요'); return; } listens++; once.disabled = true; sayExpr(main); };
    const teacher = () => `<button class="btn ghost hold" id="sp-teacher">👩‍🏫 선생님 확인 (2초 길게 누르기)</button>`;
    const showTeacher = () => { if ($('sp-teacher')) return; $('m-foot').insertAdjacentHTML('afterbegin', teacher()); bindHold($('sp-teacher'), () => pass('선생님 확인 통과')); };
    foot('', '마이크를 누르고 영어로 말해요. 50점이면 통과!');
    if (!SPK.SpeechRec) { $('sp-res').innerHTML = helpBox('nosupport'); showTeacher(); }
    const mic = $('sp-mic'); let busy = false;
    mic.onclick = async () => {
      unlockAudio(); if (busy) { SPK.listen.stop && SPK.listen.stop(); return; }
      stopVoice(); busy = true; mic.classList.add('rec'); mic.querySelector('.mic-t').textContent = '듣고 있어요… (다 말하면 다시 누르기)';
      const r = await SPK.listen();
      busy = false; mic.classList.remove('rec'); mic.querySelector('.mic-t').textContent = '눌러서 말하기';
      if (!M || M.st !== st) return;
      if (r.error) {
        if (r.error === 'nospeech') { toast('🤫 소리가 안 들렸어요. 🎤를 누르고 또박또박 말해요'); return; }
        $('sp-res').innerHTML = helpBox(r.error); showTeacher(); return;
      }
      const B = SPK.best(targets, r.alts), pct = Math.round(B.sc * 100), okk = B.sc >= SPK.PASS;
      const tw = tokens(B.target);
      $('sp-res').innerHTML = `<div class="sp-words">${tw.map((w, i) => `<span class="${B.ok[i] ? 'g' : 'r'}">${esc(w)}</span>`).join(' ')}</div>
        <div class="sp-score ${okk ? 'ok' : ''}">${pct}점 ${okk ? '· 통과! 🎉' : '· 50점이면 통과예요'}</div><div class="sp-heard">컴퓨터가 들은 말: “${esc(B.heard)}”</div>`;
      if (okk) { noteLearned(B.target); mic.disabled = true; voiceLine(line('c3')).then(() => pass('목소리 조각이 반짝여요!')); }
      else { M.fails++; sfx.wrong(); if (M.fails >= 3) toast('🐢 천천히 버튼으로 한 번 더 들어 봐요'); if (M.fails >= 2) showTeacher(); }
    };
  },

  /* ✍️ 문장 만들기 (낱말 카드) */
  order(st) {
    st = { ...st, ko: st.ko || EXPR[st.words]?.ko || '' };
    const L = lv(), words = tokens(st.words);
    const cards = shuffle([...words, ...(L >= 2 ? st.extra || [] : [])].map((w, i) => ({ w, i })));
    let seq = [];
    const draw = () => {
      $('m-body').innerHTML = `${st.ko && L < 3 ? `<div class="sp-ko">${esc(st.ko)}</div>` : st.ko ? `<div class="sp-situ">${esc(st.ko)}</div>` : ''}
        ${st.play ? `<div class="m-listen">${playBtn(st.play)}</div>` : ''}
        <div class="slots">${words.map((_, k) => { const c = cards.find(x => x.i === seq[k]); return `<span class="slot ${c ? 'fill' : ''}" data-k="${k}">${c ? esc(c.w) : ''}</span>`; }).join('')}</div>
        <div class="tiles">${cards.map(c => `<button class="tile en ${seq.includes(c.i) ? 'used' : ''}" data-i="${c.i}">${esc(c.w)}</button>`).join('')}</div>`;
      bindPlay($('m-body'));
      $('m-body').querySelectorAll('.tile').forEach(b => b.onclick = () => { if (seq.length >= words.length || seq.includes(+b.dataset.i)) return; seq.push(+b.dataset.i); sfx.key(); draw(); });
      $('m-body').querySelectorAll('.slot.fill').forEach(b => b.onclick = () => { seq.splice(+b.dataset.k, 1); sfx.tap(); draw(); });
      foot(`<button class="btn ghost" data-reset>${ICON.undo}처음부터</button><button class="btn teal" data-ok ${seq.length === words.length ? '' : 'disabled'}>확인</button>`);
      $('m-foot').querySelector('[data-reset]').onclick = () => { seq = []; sfx.tap(); draw(); };
      $('m-foot').querySelector('[data-ok]').onclick = () => {
        const got = seq.map(i => cards.find(c => c.i === i).w).join(' ');
        if (clean(got) !== clean(st.words)) { wrong(); return; }
        if (L === 3 && st.blank) return blankPhase();
        noteLearned(st.words); pass();
      };
    };
    const blankPhase = () => {
      const shownS = words.map(w => clean(w) === clean(st.blank) ? '<u class="bl">____</u>' : esc(w)).join(' ');
      $('m-body').innerHTML = `<div class="sp-situ">순서는 맞았어요! 이제 빈칸의 낱말을 직접 써요.</div><div class="sp-target en">${shownS}</div>
        <input class="type-in en" id="t-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="낱말 쓰기">`;
      foot(`<button class="btn teal" data-ok>확인</button>`);
      const chk = () => { if (clean($('t-in').value) === clean(st.blank)) { noteLearned(st.words); pass(); } else wrong('철자를 다시 확인해 봐요'); };
      $('m-foot').querySelector('[data-ok]').onclick = chk; $('t-in').onkeydown = e => { if (e.key === 'Enter') chk(); };
      setTimeout(() => $('t-in').focus(), 200);
    };
    draw();
  },

  /* 🔤 철자 맞추기 */
  spell(st) {
    const L = lv(), word = st.word;
    const head = `<div class="sp-word">${st.img ? `<span class="pic photo sw" data-pic="${st.img}" data-emoji=""></span>` : ''}<span>${esc(st.ko || '')}</span>${playBtnWord(word)}</div>`;
    if (L === 3) {
      $('m-body').innerHTML = `${head}<input class="type-in en" id="t-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="영어로 쓰기">`;
      foot(`<button class="btn teal" data-ok>확인</button>`); bindPlay($('m-body'));
      const chk = () => { if (clean($('t-in').value) === clean(word)) pass(); else wrong('철자를 다시 확인해 봐요'); };
      $('m-foot').querySelector('[data-ok]').onclick = chk; $('t-in').onkeydown = e => { if (e.key === 'Enter') chk(); };
      return;
    }
    const letters = word.split('');
    const pool = 'abcdefghijklmnoprstuwy'.split('').filter(c => !letters.includes(c));
    const extra = L === 2 ? shuffle(pool).slice(0, 3) : [];
    const tiles = shuffle([...letters, ...extra].map((c, i) => ({ c, i })));
    let seq = [];
    const draw = () => {
      $('m-body').innerHTML = `${head}<div class="slots letters">${letters.map((_, k) => { const t = tiles.find(x => x.i === seq[k]); return `<span class="slot ${t ? 'fill' : ''}" data-k="${k}">${t ? t.c : ''}</span>`; }).join('')}</div>
        <div class="tiles">${tiles.map(t => `<button class="tile en letter ${seq.includes(t.i) ? 'used' : ''}" data-i="${t.i}">${t.c}</button>`).join('')}</div>`;
      bindPlay($('m-body'));
      $('m-body').querySelectorAll('.tile').forEach(b => b.onclick = () => { if (seq.length >= letters.length || seq.includes(+b.dataset.i)) return; seq.push(+b.dataset.i); sfx.key(); draw(); });
      $('m-body').querySelectorAll('.slot.fill').forEach(b => b.onclick = () => { seq.splice(+b.dataset.k, 1); sfx.tap(); draw(); });
      foot(`<button class="btn ghost" data-reset>${ICON.undo}처음부터</button><button class="btn teal" data-ok ${seq.length === letters.length ? '' : 'disabled'}>확인</button>`);
      $('m-foot').querySelector('[data-reset]').onclick = () => { seq = []; draw(); };
      $('m-foot').querySelector('[data-ok]').onclick = () => { const got = seq.map(i => tiles.find(t => t.i === i).c).join(''); if (got === word) pass(); else { wrong('철자가 달라요. 소리를 다시 들어 봐요'); } };
    };
    draw();
  },

  /* ✍️ 빈칸 채우기 */
  fill(st) {
    const L = lv();
    const sent = esc(st.text).replace('___', '<u class="bl" id="bl">____</u>');
    const opts = shuffle(st.opts);
    $('m-body').innerHTML = `${st.ko && L < 3 ? `<div class="sp-ko">${esc(st.ko)}</div>` : ''}${st.play ? `<div class="m-listen">${playBtn(st.play)}</div>` : ''}
      <div class="sp-target en">${sent}</div>
      ${L === 3 ? `<input class="type-in en" id="t-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="빈칸 낱말 쓰기">` : `<div class="tiles">${opts.map(o => `<button class="tile en" data-w="${esc(o)}">${esc(o)}</button>`).join('')}</div>`}`;
    bindPlay($('m-body'));
    const full = () => st.text.replace('___', st.a);
    if (L === 3) {
      foot(`<button class="btn teal" data-ok>확인</button>`);
      const chk = () => { if (clean($('t-in').value) === clean(st.a)) { noteLearned(full()); pass(); } else wrong('철자나 낱말을 다시 생각해 봐요'); };
      $('m-foot').querySelector('[data-ok]').onclick = chk; $('t-in').onkeydown = e => { if (e.key === 'Enter') chk(); };
    } else {
      foot();
      $('m-body').querySelectorAll('.tile').forEach(b => b.onclick = () => { $('bl').textContent = b.dataset.w; if (b.dataset.w === st.a) { b.classList.add('ok'); noteLearned(full()); pass(); } else { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 600); wrong(st.no); } });
    }
  },

  /* 🔗 짝 맞추기 (왼쪽 → 오른쪽) */
  match(st) {
    const links = {}; let pickL = null;
    const right = st.keepRight ? st.right : shuffle(st.right);
    const color = id => Object.keys(links).indexOf(id);
    const draw = () => {
      $('m-body').innerHTML = `${st.pic || ''}${st.play ? `<div class="m-listen">${playBtn(st.play, '🔊 대사 듣기')}</div>` : ''}<div class="match">
        <div class="mcol">${st.left.map(it => { const c = links[it.id] ? color(it.id) : -1; return `<button class="mcard ${pickL === it.id ? 'sel' : ''} ${c >= 0 ? 'c' + c : ''}" data-l="${it.id}">${st.left.every(x => x.img) ? `<span class="pic photo sm" data-pic="${it.img}" data-emoji=""></span>` : !it.label && it.e ? `<span class="o-emo">${it.e}</span>` : ''}<span>${esc(it.label || '')}</span>${c >= 0 ? `<b class="num">${c + 1}</b>` : ''}</button>`; }).join('')}</div>
        <div class="mcol">${right.map(it => { const l = Object.keys(links).find(k => links[k] === it.id); const c = l ? color(l) : -1; return `<button class="mcard r ${c >= 0 ? 'c' + c : ''}" data-r="${it.id}">${c >= 0 ? `<b class="num">${c + 1}</b>` : ''}<span class="${/[가-힣]/.test(it.label) ? '' : 'en'}">${esc(it.label)}</span>${it.say ? `<i class="mini-say" data-say="${esc(it.say)}">🔊</i>` : ''}</button>`; }).join('')}</div></div>`;
      initPics($('m-body')); bindPlay($('m-body'));
      $('m-body').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const id = b.dataset.l; sfx.tap(); if (links[id]) { delete links[id]; pickL = id; } else pickL = pickL === id ? null : id; draw(); });
      $('m-body').querySelectorAll('[data-r]').forEach(b => b.onclick = e => {
        if (e.target.closest('.mini-say')) { unlockAudio(); sayExpr(e.target.closest('.mini-say').dataset.say); return; }
        const id = b.dataset.r; if (!pickL) { toast('왼쪽 카드를 먼저 눌러요'); return; }
        for (const k of Object.keys(links)) if (links[k] === id) delete links[k];
        links[pickL] = id; pickL = null; sfx.key(); draw();
      });
      const n = Object.keys(links).length;
      foot(`<button class="btn ghost" data-reset>${ICON.undo}다시 잇기</button><button class="btn teal" data-ok ${n === st.left.length ? '' : 'disabled'}>확인</button>`);
      $('m-foot').querySelector('[data-reset]').onclick = () => { for (const k in links) delete links[k]; pickL = null; draw(); };
      $('m-foot').querySelector('[data-ok]').onclick = () => { if (Object.entries(st.answer).every(([l, r]) => links[l] === r)) pass(); else wrong('짝이 틀린 것이 있어요. 다시 들어 봐요'); };
    };
    draw();
  },

  /* 🖼️ 몽타주 */
  montage(st) {
    const PARTS = {
      hair: { name: '머리', opts: [['short-straight', 'short straight hair'], ['short-curly', 'short curly hair'], ['long-straight', 'long straight hair'], ['long-curly', 'long curly hair']] },
      eyes: { name: '눈', opts: [['blue', 'blue eyes'], ['brown', 'brown eyes'], ['green', 'green eyes']] },
      glasses: { name: '안경', opts: [['none', 'no glasses'], ['yellow', 'yellow glasses'], ['black', 'black glasses'], ['sun', 'sunglasses']] },
      shirt: { name: '옷', opts: [['green', 'green T-shirt'], ['red', 'red T-shirt'], ['blue', 'blue T-shirt'], ['yellow', 'yellow T-shirt']] },
      hat: { name: '모자', opts: [['none', 'no cap'], ['cap', 'a cap']] },
    };
    const keys = st.parts || ['hair', 'eyes', 'glasses', 'shirt'];
    const cur = Object.assign({ hair: 'short-straight', eyes: 'brown', glasses: 'none', shirt: 'red', hat: 'none' }, st.start || {});
    const draw = () => {
      $('m-body').innerHTML = `${st.play ? `<div class="m-listen">${playBtn(st.play, '🔊 설명 듣기')}</div>` : ''}<div class="mont">
        <div class="mont-face">${faceArt(cur)}</div>
        <div class="mont-parts">${keys.map(k => `<div class="mp"><b>${PARTS[k].name}</b><div class="mp-opts">${PARTS[k].opts.map(([v, en]) => `<button class="mpo en ${cur[k] === v ? 'on' : ''}" data-k="${k}" data-v="${v}">${en}</button>`).join('')}</div></div>`).join('')}</div></div>`;
      bindPlay($('m-body'));
      $('m-body').querySelectorAll('.mpo').forEach(b => b.onclick = () => { cur[b.dataset.k] = b.dataset.v; sfx.key(); draw(); });
      foot(`<button class="btn teal" data-ok>이 사람이에요!</button>`);
      $('m-foot').querySelector('[data-ok]').onclick = async () => {
        const ok = Object.entries(st.answer).every(([k, v]) => cur[k] === v);
        if (ok) { if (st.yes) { $('mission').classList.add('hidden'); await say(st.yes); $('mission').classList.remove('hidden'); } pass('몽타주 완성!'); }
        else { if (st.noLine) { $('mission').classList.add('hidden'); await say(st.noLine); $('mission').classList.remove('hidden'); } wrong('설명과 다른 곳이 있어요. 다시 들어 봐요'); }
      };
    };
    draw();
  },

  /* 🧭 길 찾기 */
  route(st) {
    let seq = [];
    const draw = (path = null) => {
      $('m-body').innerHTML = `${st.play ? `<div class="m-listen">${playBtn(st.play, '🔊 길 안내 듣기')}</div>` : ''}
        <div class="route"><div class="r-map">${routeSVG(st, path)}</div>
        <div class="r-side"><div class="r-seq">${seq.length ? seq.map(c => `<span class="rc">${CMD[c].ic} <i class="en">${CMD[c].en}</i></span>`).join('') : '<span class="r-empty">아래 화살표를 안내 순서대로 눌러요</span>'}</div>
        <div class="r-btns">${Object.entries(CMD).map(([k, c]) => `<button class="btn r-btn" data-c="${k}">${c.ic}<span class="en">${c.en}</span></button>`).join('')}</div></div></div>`;
      bindPlay($('m-body'));
      $('m-body').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { if (seq.length >= 8) return; seq.push(b.dataset.c); sfx.key(); draw(); });
      foot(`<button class="btn ghost" data-undo ${seq.length ? '' : 'disabled'}>${ICON.undo}되돌리기</button><button class="btn teal" data-ok ${seq.length ? '' : 'disabled'}>출발!</button>`);
      $('m-foot').querySelector('[data-undo]').onclick = () => { seq.pop(); draw(); };
      $('m-foot').querySelector('[data-ok]').onclick = async () => {
        const p = walk(st, seq); draw(p);
        await wait(900 + p.length * 180);
        if (seq.join('') === st.answer.join('')) pass(st.ok || '도착했어요!');
        else wrong('도착한 곳이 달라요. 안내를 다시 들어 봐요');
      };
    };
    draw();
  },

  /* 🔢 금고 열기 */
  keypad(st) {
    let val = ''; const len = String(st.answer).length;
    const draw = () => {
      $('m-body').innerHTML = `${st.pic || ''}${st.play ? `<div class="m-listen">${playBtn(st.play, '🔊 가격 듣기')}</div>` : ''}
        <div class="kp-digits">${Array.from({ length: len }, (_, i) => `<div class="val ${i === val.length ? 'cur' : ''}">${val[i] || ''}</div>`).join('')}${st.unit ? `<span class="kp-unit">${st.unit}</span>` : ''}</div>
        <div class="kp-keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map(k => `<button data-k="${k}" class="${k}">${k === 'del' ? '지움' : k === 'ok' ? '확인' : k}</button>`).join('')}</div>`;
      bindPlay($('m-body')); foot();
      $('m-body').querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        const k = b.dataset.k;
        if (k === 'del') { val = val.slice(0, -1); sfx.key(); draw(); return; }
        if (k === 'ok') { if (val.length < len) { toast('칸을 모두 채워 주세요'); return; } if (+val === st.answer) pass('금고가 열렸어요!'); else { wrong(); val = ''; draw(); } return; }
        if (val.length >= len) val = ''; val += k; sfx.key(); draw();
      });
    };
    draw();
  },

  /* 🕵️ 용의자 판정 (수첩에 직접 표시 → 범인 지목) */
  suspect(st) {
    let pick = null;
    const MK = { sus: '🔴 의심', alibi: '🟢 알리바이', unk: '❔ 모르겠음' };
    const draw = () => {
      $('m-body').innerHTML = `<div class="sus-row">${st.list.map(s => { const p = PEOPLE[s.who] || { name: s.name }; const m = S.marks[s.id] || '';
        return `<div class="sus-card ${pick === s.id ? 'pick' : ''}">
          <button class="sus-pic" data-pick="${s.id}"><span class="pic fig" data-pic="${s.img}" data-emoji="${s.e}"></span><b>${esc(s.name)}</b><small>${esc(s.job)}</small></button>
          ${playBtn(s.play, '🔊 듣기')}
          <div class="sus-marks">${Object.entries(MK).map(([k, v]) => `<button class="${m === k ? 'on' : ''}" data-m="${k}" data-s="${s.id}">${v}</button>`).join('')}</div></div>`; }).join('')}</div>
        <p class="m-note">표시는 탐정 수첩에 저장돼요. 범인을 눌러 고른 뒤 지목해요.</p>`;
      initPics($('m-body')); bindPlay($('m-body'));
      $('m-body').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { S.marks[b.dataset.s] = S.marks[b.dataset.s] === b.dataset.m ? '' : b.dataset.m; save(); sfx.key(); draw(); });
      $('m-body').querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { pick = b.dataset.pick; sfx.tap(); draw(); });
      foot(`<button class="btn teal" data-ok ${pick ? '' : 'disabled'}>👉 이 사람이 범인이에요!</button>`);
      $('m-foot').querySelector('[data-ok]').onclick = () => { if (pick === st.answer) pass('범인을 찾았어요!'); else wrong(st.no || '알리바이와 생김새를 다시 확인해 봐요'); };
    };
    draw();
  },
};
function playBtnWord(w) { return `<button class="btn listen sm" data-say="${esc(w)}" aria-label="듣기">${ICON.sound}</button>`; }
function helpBox(kind) { const t = SPK.MIC_HELP[kind] || ['🎤 마이크 문제']; return `<div class="help"><b>${t[0]}</b>${t.slice(1).map(x => `<div>${x}</div>`).join('')}</div>`; }
function bindHold(btn, fn) {
  let t = 0;
  const start = e => { e.preventDefault(); btn.classList.add('holding'); t = setTimeout(() => { btn.classList.remove('holding'); fn(); }, 2000); };
  const end = () => { clearTimeout(t); btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', start); btn.addEventListener('pointerup', end); btn.addEventListener('pointerleave', end); btn.addEventListener('pointercancel', end);
}

/* ---------------- 몽타주 얼굴 그림 ---------------- */
const LAYER = { hair: { 'short-straight': 0, 'short-curly': 1, 'long-straight': 2, 'long-curly': 3 }, shirt: { green: 0, red: 1, blue: 2, yellow: 3 }, eyes: { blue: 0, brown: 1, green: 2 }, glasses: { yellow: 0, black: 1, none: 2, sun: 3 } };
function faceArt(c) {
  // img/item/montage 부품 그림을 겹쳐요 (face → hair → shirt → eye → glass → cap). 그림이 없으면 SVG로 그려요
  if (found['item/montage/face'] === null) return faceSVG(c);
  const parts = ['face', 'hair' + LAYER.hair[c.hair], 'shirt' + LAYER.shirt[c.shirt], 'eye' + LAYER.eyes[c.eyes], 'glass' + LAYER.glasses[c.glasses], ...(c.hat === 'cap' ? ['cap'] : [])];
  return `<div class="layers">${parts.map(x => `<img src="../img/item/montage/${x}.webp" alt="">`).join('')}</div>`;
}
probe('item/montage/face');
function faceSVG(c) {
  const H = '#5a3a22', eye = { blue: '#3a7bd5', brown: '#7a4a24', green: '#3a9a5a' }[c.eyes];
  const shirt = { green: '#3fae5a', red: '#d9453b', blue: '#3a6fd8', yellow: '#f2c230' }[c.shirt];
  const long = c.hair.startsWith('long'), curly = c.hair.endsWith('curly');
  const back = !long ? '' : curly
    ? `<g fill="${H}">${[0, 1, 2, 3, 4].map(i => `<circle cx="50" cy="${100 + i * 24}" r="17"/><circle cx="150" cy="${100 + i * 24}" r="17"/>`).join('')}</g>`
    : `<path d="M46 96 Q40 200 58 214 L84 214 L84 100 Z M154 96 Q160 200 142 214 L116 214 L116 100 Z" fill="${H}"/>`;
  const front = curly
    ? `<g fill="${H}">${[...Array(11)].map((_, i) => { const a = Math.PI * (i / 10); return `<circle cx="${(100 - Math.cos(a) * 52).toFixed(1)}" cy="${(92 - Math.sin(a) * 42).toFixed(1)}" r="15"/>`; }).join('')}</g>`
    : `<path d="M48 98 Q50 38 100 36 Q150 38 152 98 Q130 68 100 70 Q70 68 48 98 Z" fill="${H}"/>`;
  const glasses = c.glasses === 'none' ? '' : c.glasses === 'sun'
    ? `<g fill="#222"><rect x="64" y="96" width="30" height="20" rx="7"/><rect x="106" y="96" width="30" height="20" rx="7"/><rect x="92" y="103" width="16" height="3"/></g>`
    : `<g fill="none" stroke="${c.glasses === 'yellow' ? '#f2c230' : '#222'}" stroke-width="4.5"><circle cx="80" cy="106" r="14"/><circle cx="120" cy="106" r="14"/><path d="M94 106 H106"/></g>`;
  const cap = c.hat === 'cap' ? `<path d="M48 84 Q100 18 152 84 Z" fill="#2b3a67"/><rect x="30" y="78" width="96" height="11" rx="5" fill="#2b3a67"/>` : '';
  return `<svg viewBox="0 0 200 240">${back}<rect x="40" y="192" width="120" height="60" rx="30" fill="${shirt}"/><rect x="86" y="160" width="28" height="36" fill="#f2c9a5"/>
    <ellipse cx="100" cy="112" rx="50" ry="58" fill="#f6d2b0"/>${front}
    <circle cx="80" cy="106" r="7" fill="#fff"/><circle cx="120" cy="106" r="7" fill="#fff"/><circle cx="80" cy="107" r="4.5" fill="${eye}"/><circle cx="120" cy="107" r="4.5" fill="${eye}"/>
    <path d="M86 140 Q100 150 114 140" stroke="#a0523d" stroke-width="4" fill="none" stroke-linecap="round"/>${glasses}${cap}</svg>`;
}

/* ---------------- 길 찾기 지도 ---------------- */
const CMD = { S: { ic: '⬆️', en: 'Go straight' }, L: { ic: '⬅️', en: 'Turn left' }, R: { ic: '➡️', en: 'Turn right' } };
function walk(st, seq) {
  let [x, y] = st.start, dir = 0; const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]]; const pts = [[x, y]];
  for (const c of seq) { if (c === 'L') dir = (dir + 3) % 4; if (c === 'R') dir = (dir + 1) % 4; x += D4[dir][0]; y += D4[dir][1]; pts.push([x, y]); }
  return pts;
}
function routeSVG(st, path) {
  const N = st.size || 5, s = 60, pad = 30, W = pad * 2 + s * (N - 1);
  let g = `<rect x="0" y="0" width="${W}" height="${W}" rx="18" fill="#cfe7c4"/>`;
  for (let i = 0; i < N; i++) { g += `<rect x="${pad - 9}" y="${pad + i * s - 9}" width="${s * (N - 1) + 18}" height="18" fill="#f3efe4"/><rect x="${pad + i * s - 9}" y="${pad - 9}" width="18" height="${s * (N - 1) + 18}" fill="#f3efe4"/>`; }
  for (const b of st.places || []) g += `<g transform="translate(${pad + b.x * s - 30},${pad + b.y * s - 30})"><rect x="12" y="12" width="36" height="36" rx="8" fill="${b.c || '#fff'}" stroke="#8a7a5a" stroke-width="1.5"/><text x="30" y="36" font-size="18" text-anchor="middle">${b.e}</text><text x="30" y="58" font-size="9.5" text-anchor="middle" fill="#333" font-weight="700">${esc(b.name)}</text></g>`;
  const [sx, sy] = st.start; g += `<circle cx="${pad + sx * s}" cy="${pad + sy * s}" r="11" fill="#ff7a3d"/><text x="${pad + sx * s}" y="${pad + sy * s + 30}" font-size="11" text-anchor="middle" font-weight="700">출발</text>`;
  if (path && path.length > 1) {
    const d = path.map(([x, y], i) => `${i ? 'L' : 'M'}${pad + x * s},${pad + y * s}`).join(' ');
    const [ex, ey] = path[path.length - 1];
    g += `<path d="${d}" stroke="#ff7a3d" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" class="walkline"/><text x="${pad + ex * s}" y="${pad + ey * s + 7}" font-size="22" text-anchor="middle" class="walker">🕵️</text>`;
  }
  return `<svg viewBox="-4 -4 ${W + 8} ${W + 8}">${g}</svg>`;
}

/* ---------------- 탐정 수첩 ---------------- */
let nbTab = 'clue';
function openNotebook(tab = nbTab) {
  nbTab = tab; sfx.page();
  $('nb-tab-sus').classList.toggle('hidden', !D.suspects);
  document.querySelectorAll('.nb-tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === nbTab));
  const body = $('nb-body');
  if (nbTab === 'clue') {
    body.innerHTML = `<div class="nb-clues">${Object.entries(D.clues).map(([id, c]) => { const has = S.clues.includes(id); return `<button class="ev ${has ? '' : 'empty'}" data-ev="${has ? id : ''}"><span class="pic sm" data-pic="${has ? c.img : ''}" data-emoji="${has ? c.emoji : '❔'}"></span><b>${has ? esc(c.name) : '???'}</b></button>`; }).join('')}</div>`;
    initPics(body);
    body.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => { if (b.dataset.ev) { const c = D.clues[b.dataset.ev]; toast(`${c.name}: ${c.text}`, 4200); } });
  } else if (nbTab === 'sus') {
    const MK = { sus: '🔴 의심', alibi: '🟢 알리바이', unk: '❔ 모르겠음', '': '표시 안 함' };
    body.innerHTML = `<div class="nb-sus">${D.suspects.map(s => `<div class="nb-s"><span class="pic sm" data-pic="${s.img}" data-emoji="${s.e}"></span><b>${esc(s.name)}</b><span>${MK[S.marks[s.id] || '']}</span><small>${esc(s.note)}</small></div>`).join('')}</div>`;
    initPics(body);
  } else {
    const list = S.learned.filter(t => EXPR[t]);
    body.innerHTML = list.length ? `<div class="nb-expr">${list.map(t => `<button class="ex" data-say="${esc(t)}"><span class="en">🔊 ${esc(t)}</span><small>${esc(EXPR[t].ko)}</small></button>`).join('')}</div>`
      : '<p class="m-note">대사를 듣고 말하기 주문을 통과하면 표현이 여기에 모여요.</p>';
    bindPlay(body);
  }
  $('notebook').classList.remove('hidden');
}

/* ---------------- 장면 · 엔딩 ---------------- */
async function playScenes(scenes) {
  for (const sc of scenes) {
    await go('scr-scene', () => fillBg($('scene-bg'), sc.bg));
    if (sc.pick === 'level') { await say(sc.lines); await pickLevel(); continue; }
    if (sc.clue) { await say(sc.lines); await getClue(sc.clue); continue; }
    await say(sc.lines);
  }
}
async function playEnding() {
  await playScenes(D.ending);
  S.done = true; save();
  const badges = get('badges', {}); const prev = badges[EP] || 0; badges[EP] = Math.max(prev, S.level || 1); set('badges', badges);
  const L = LV[S.level || 1];
  $('res-badge').textContent = L.badge; fillPic($('res-badge'), 'ui/badge_' + (S.level || 1), L.badge); $('res-title').textContent = `${D.no}탄 해결! ${L.name}`;
  $('res-time').textContent = fmt(S.elapsed); $('res-hint').textContent = S.hints + '번'; $('res-speak').textContent = S.speakOk + '번';
  $('res-msg').textContent = S.hints === 0 ? '힌트 없이 해결한 명탐정!' : '끝까지 영어로 말하며 사건을 풀었어요. 정말 멋져요!';
  const nx = $('res-next'); if (EP < 3) { nx.href = `game.html?ep=${EP + 1}`; nx.textContent = `${EP + 1}탄으로 ▶`; } else { nx.href = 'index.html'; nx.textContent = '🏆 사건 목록으로'; nx.nextElementSibling?.classList.add('hidden'); }
  sfx.fanfare(); $('result').classList.remove('hidden');
}

/* ---------------- 시작 ---------------- */
async function newGame() {
  S = fresh(); save();
  if (!get('avatar')) await pickAvatar(); else await startEpisode();
}
async function pickAvatar() { await go('scr-select', () => initPics($('scr-select'))); }
async function startEpisode() {
  await playScenes(D.prologue);
  if (!S.level) await pickLevel();
  S.prologue = true; save();
  await toMap();
}
async function continueGame() {
  if (!S.prologue) return newGame();
  if (S.room >= D.rooms.length) return playEnding();
  await toMap();
}

async function talkRoom(i) {
  RI = i; const r = room();
  if (!S.intro[i]) { S.intro[i] = true; save(); await say(r.intro); }
  const k = roomStep();
  if ((i === S.room || TESTER) && k < r.steps.length) {
    // 미션을 하나 통과하면 다음 미션으로 바로 이어가요 (창을 닫으면 멈춤)
    let before;
    do { before = S.step; await runCurrent(); } while (S.room === i && S.step > before && S.step < r.steps.length);
    return;
  }
  if (i > S.room) return hiro('아직은 이야기할 때가 아니에요. 먼저 다른 곳을 조사해요!');
  return say(r.replay || r.intro);
}
function exploreApi() {
  return {
    get S() { return S; }, save, say, sfx, probe, fillPic, getClue, renderPieces, openNotebook, toast, go, enterRoom, talkRoom,
    stopVoice, tester: TESTER, current: () => current, level: () => S.level || 1, muted: () => isMuted(),
    dialogOpen: () => !$('dialog').classList.contains('hidden'),
    ep: EP, roomId: i => D.rooms[i] && D.rooms[i].id, personName: id => personOf(id).name,
    npcMuted: i => { const r = D.rooms[i]; const k = i < S.room ? r.steps.length : i === S.room ? S.step : 0; return !!r.mute && k < (r.unmuteAt ?? 1); },
    roomStepOf: i => (i < S.room ? D.rooms[i].steps.length : i === S.room ? S.step : 0),
    sayEnglish: t => sayLine(t),
    hasVoice: t => !!(LINE_BY_TEXT[String(t).trim()] || EXPR[t]),
    koOf: t => { const L = LINE_BY_TEXT[String(t).trim()]; return (L && L.sub) || (EXPR[t] && EXPR[t].ko) || ''; },
  };
}

function bind() {
  document.addEventListener('pointerdown', unlockAudio, { capture: true });
  $('dialog').addEventListener('click', dialogTap);
  $('dlg-say').onclick = () => { if (dlgLine) voiceLine(dlgLine); };
  $('dlg-ko').onclick = () => { $('dlg-sub').classList.toggle('hidden'); };
  $('m-x').onclick = () => { sfx.tap(); closeMission(false); };
  $('nb-x').onclick = () => { sfx.page(); $('notebook').classList.add('hidden'); stopVoice(); };
  $('notebook').addEventListener('click', e => { if (e.target.id === 'notebook') { $('notebook').classList.add('hidden'); stopVoice(); } });
  document.querySelectorAll('.nb-tabs button').forEach(b => b.onclick = () => openNotebook(b.dataset.tab));
  $('map-note').onclick = $('room-note').onclick = () => openNotebook();
  $('map-hint').onclick = $('room-hint').onclick = () => { sfx.tap(); roomHint(); };
  $('m-go').onclick = () => { unlockAudio(); sfx.tap(); runCurrent(); };
  $('room-exit').onclick = () => { sfx.tap(); toMap(); };
  $('room-replay').onclick = () => { sfx.tap(); say(room().replay || room().intro); };
  $('room-npc').onclick = () => {
    const r = room(); sfx.tap();
    if (r.mute && roomStep() < (r.unmuteAt ?? 1)) return hiro(`${personOf(r.npc).name}은(는) 아직 말을 못 해요. 🎤 말하기 주문으로 목소리를 찾아 줘요!`);
    say(r.replay || r.intro);
  };
  $('btn-new').onclick = () => { unlockAudio(); sfx.tap(); newGame(); };
  $('btn-continue').onclick = () => { unlockAudio(); sfx.tap(); continueGame(); };
  document.querySelectorAll('.sel-card').forEach(c => c.onclick = () => { unlockAudio(); sfx.event(); set('avatar', c.dataset.av); startEpisode(); });
  if (TESTER) {
    $('tester').classList.remove('hidden');
    $('t-pass').onclick = () => { if (M) pass('테스터 통과'); else toast('미션 창이 열려 있을 때 눌러요'); };
    $('t-room').onclick = async () => { if (current !== 'scr-room') { toast('방 안에서 눌러요'); return; } if (RI !== S.room) { S.room = RI; } S.step = room().steps.length; save(); renderSteps(); await solveRoom(); };
    $('t-end').onclick = () => { S.room = D.rooms.length; S.pieces = 5; save(); playEnding(); };
  }
}

async function boot() {
  const mod = await import(`../data/ep${EP}.js?v=202612151457`);
  D = mod.default;
  document.title = `영어 탐정 사무소 ${EP}탄 · ${D.title}`;
  $('title-ep').textContent = `영어 탐정 사무소 · ${EP}탄`;
  $('title-name').textContent = D.title; $('title-sub').textContent = D.sub;
  fillBg($('title-bg'), D.cover, () => { if (D.coverText !== false) $('scr-title').classList.add('has-art'); });
  for (const [k, v] of Object.entries(D.cast || {})) PEOPLE[k] = { ...PEOPLE[k], ...v };
  bind();
  if (D.explore) { initExplore(exploreApi(), D.explore); $('room-exit').querySelector('span').textContent = '밖으로'; initPics($('scr-explore')); }
  const saved = load();
  if (saved && saved.prologue && !saved.done) { S = saved; $('btn-continue').classList.remove('hidden'); }
  else if (saved) S = saved;
  initPics();
}
boot();
window.__det = { get state() { return S; }, enterRoom, toMap, openMission, playEnding, forcePass: () => M && pass('점검 통과'), get D() { return D; } };
