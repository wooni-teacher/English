// 🧭 1인칭 탐험 모드 (Point & Click)
// 장면(scene)마다 배경 그림 + 클릭 영역(hotspot)을 데이터로 정의해요.
// 좌표는 그림 원본 기준 비율(%) [x, y, w, h] — 화면 크기가 달라도 그림과 같이 움직여요.
// 그림 파일이 없으면 임시 장면으로 보이고, 클릭 영역에 이름표가 붙어요.

import { get, set } from '../../shared/store.js?v=202612151457';
import POS from '../data/positions.js?v=202612151457';

let A = null;           // 엔진 API
let X = null;           // 탐험 데이터 (D.explore)
const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- 설정 ---------------- */
const OPT_KEY = 'explore-options';
const opt = () => Object.assign({ fast: false, noShake: false, noAmb: false }, get(OPT_KEY, {}));
const setOpt = o => set(OPT_KEY, Object.assign(opt(), o));
const reduce = () => opt().fast || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- 소리 (파일 없이 만드는 효과음·환경음) ---------------- */
let AC = null, ambNodes = [], ambKind = '';
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function noiseBuf(sec = 2, brown = false) {
  const c = ac(); const b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate); const d = b.getChannelData(0); let last = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
  return b;
}
const SND = {
  step(i = 0) {
    const c = ac(); if (!c) return; const t = c.currentTime + i * 0.28;
    const s = c.createBufferSource(); s.buffer = noiseBuf(0.15); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520 + Math.random() * 160;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + 0.16);
  },
  steps(n = 3) { for (let i = 0; i < n; i++) SND.step(i); },
  door() {
    const c = ac(); if (!c) return; const t = c.currentTime;
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(180, t); o.frequency.linearRampToValueAtTime(120, t + 0.45);
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 6;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(f).connect(g).connect(c.destination); o.start(t); o.stop(t + 0.55);
    const s = c.createBufferSource(); s.buffer = noiseBuf(0.2, true); const g2 = c.createGain(); g2.gain.setValueAtTime(0.5, t + 0.48); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.66);
    s.connect(g2).connect(c.destination); s.start(t + 0.48);
  },
  drawer() {
    const c = ac(); if (!c) return; const t = c.currentTime;
    const s = c.createBufferSource(); s.buffer = noiseBuf(0.5); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1600, t + 0.4); f.Q.value = 2;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    s.connect(f).connect(g).connect(c.destination); s.start(t);
  },
  paper() {
    const c = ac(); if (!c) return; const t = c.currentTime;
    const s = c.createBufferSource(); s.buffer = noiseBuf(0.3); const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    s.connect(f).connect(g).connect(c.destination); s.start(t);
  },
  locked() {
    const c = ac(); if (!c) return; const t = c.currentTime;
    [0, 0.09].forEach(d => { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 210; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.05, t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.07); o.connect(g).connect(c.destination); o.start(t + d); o.stop(t + d + 0.08); });
  },
};
function stopAmb() { ambNodes.forEach(n => { try { n.stop ? n.stop() : n.disconnect(); } catch (e) {} }); ambNodes = []; ambKind = ''; clearInterval(stopAmb.birds); }
function playAmb(kind) {
  if (opt().noAmb || A.muted()) { stopAmb(); return; }
  if (kind === ambKind) return; stopAmb(); ambKind = kind || '';
  const c = ac(); if (!c || !kind) return;
  const master = c.createGain(); master.gain.value = 0; master.connect(c.destination); master.gain.linearRampToValueAtTime(1, c.currentTime + 1.2); ambNodes.push(master);
  if (kind === 'sea' || kind === 'town') {
    const s = c.createBufferSource(); s.buffer = noiseBuf(4, true); s.loop = true;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind === 'sea' ? 700 : 380;
    const g = c.createGain(); g.gain.value = kind === 'sea' ? 0.11 : 0.05;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.12; const lg = c.createGain(); lg.gain.value = kind === 'sea' ? 0.07 : 0.02; lfo.connect(lg).connect(g.gain);
    s.connect(f).connect(g).connect(master); s.start(); lfo.start(); ambNodes.push(s, lfo);
  }
  if (kind === 'town' || kind === 'sea' || kind === 'garden') {
    const chirp = () => {
      if (!ambKind) return; const t = c.currentTime;
      for (let k = 0; k < 2 + Math.floor(Math.random() * 3); k++) {
        const o = c.createOscillator(); o.type = 'sine'; const base = 2600 + Math.random() * 1400, tt = t + k * 0.13;
        o.frequency.setValueAtTime(base, tt); o.frequency.exponentialRampToValueAtTime(base * 1.4, tt + 0.07);
        const g = c.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.025, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.1);
        o.connect(g).connect(master); o.start(tt); o.stop(tt + 0.12);
      }
    };
    stopAmb.birds = setInterval(() => { if (Math.random() < 0.55) chirp(); }, 2600);
  }
  if (kind === 'indoor') {
    const tick = () => { if (ambKind !== 'indoor') return; const t = c.currentTime; const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 1900; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.012, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04); o.connect(g).connect(master); o.start(t); o.stop(t + 0.05); };
    stopAmb.birds = setInterval(tick, 1000);
  }
}

/* ---------------- 조건 (잠금 해제·상태 변화) ---------------- */
// 'room>=2' · 'step>=1' · 'flag:drawer' · '!flag:drawer' · 'pieces>=3' · 'a && b'
function cond(c) {
  if (!c) return true;
  return String(c).split('&&').every(part => {
    const p = part.trim(); if (!p) return true;
    if (p.startsWith('!')) return !cond(p.slice(1));
    if (p.startsWith('flag:')) return !!(A.S.flags || {})[p.slice(5)];
    const m = /^(room|pieces|step)\s*(>=|<=|==|>|<)\s*(\d+)$/.exec(p); if (!m) return false;
    const v = m[1] === 'step' ? A.roomStepOf(0) : A.S[m[1]]; const n = +m[3];
    return { '>=': v >= n, '<=': v <= n, '==': v === n, '>': v > n, '<': v < n }[m[2]];
  });
}
const setFlag = k => { A.S.flags = A.S.flags || {}; A.S.flags[k] = true; A.save(); };

/* ---------------- 장면 그리기 ---------------- */
let cur = null, imgKey = '', aspect = 16 / 9, pan = { x: 0, y: 0 }, history = [], busy = false, idleT = 0, lastAct = Date.now();
const scene = id => X.scenes[id];
function overrides() { return get('explore-rects', {}); }
function rectOf(sc, h) {
  const ov = overrides()[`${sc.id}:${imgKey}:${h.id}`];
  if (ov) return ov;
  if (h.at && !Array.isArray(h.at)) return h.at[imgKey] || h.at['*'] || [40, 40, 20, 20];
  return h.at || [40, 40, 20, 20];
}
async function pickImg(sc) {
  const list = (sc.states || []).filter(x => cond(x.when)).map(x => x.img).concat(sc.img || []);
  for (const p of list) { const ext = await A.probe(p); if (ext) return { key: p, src: `../img/${p}.${ext}` }; }
  return null;
}
function viewport() { return $('ex-view'); }
function layout() {
  const v = viewport(), st = $('ex-stage'); if (!v || !st) return;
  const vw = v.clientWidth, vh = v.clientHeight;
  let w = vh * aspect, h = vh; if (w < vw) { w = vw; h = vw / aspect; }
  st.style.width = w + 'px'; st.style.height = h + 'px';
  pan.x = Math.min(0, Math.max(vw - w, pan.x)); pan.y = Math.min(0, Math.max(vh - h, pan.y));
  st.style.left = pan.x + 'px'; st.style.top = pan.y + 'px';
  $('ex-look').classList.toggle('hidden', w - vw < 30);
  if (lastNarrow !== null && lastNarrow !== narrow() && cur) renderHots();
}
function centerOn(xPct) {
  const v = viewport(), st = $('ex-stage'); if (!v || !st) return;
  const w = st.offsetWidth; pan.x = v.clientWidth / 2 - w * xPct / 100; layout();
}

async function render(id) {
  const sc = scene(id); cur = id; A.S.scene = id; A.S.visited = A.S.visited || {}; const first = !A.S.visited[id]; A.S.visited[id] = true; A.save();
  const pic = await pickImg(sc);
  imgKey = pic ? pic.key : 'placeholder';
  aspect = pic ? await new Promise(r => { const im = new Image(); im.onload = () => r(im.naturalWidth / im.naturalHeight); im.onerror = () => r(16 / 9); im.src = pic.src; }) : 16 / 9;
  const stage = $('ex-stage');
  stage.className = 'ex-stage' + (pic ? '' : ' placeholder');
  stage.innerHTML = (pic ? `<img class="ex-bg" src="${pic.src}" alt="" draggable="false">` : `<div class="ex-ph tone-${sc.tone || 'day'}"><span class="ph-emo">${sc.emoji || '🏘️'}</span><span class="ph-label">${esc(sc.name)}</span><span class="ph-file">그림 자리: img/${esc([].concat(sc.img)[0])}</span></div>`)
    + (sc.shimmer ? sc.shimmer.map(r => `<div class="ex-shimmer" style="${box(r)}"></div>`).join('') : '')
    + `<div class="ex-tint" style="background:${sc.outdoor ? tintOf() : 'transparent'}"></div>`
    + `<div class="ex-fx">${fxHTML(sc.fx || [])}</div>`
    + `<div class="ex-hots"></div>`;
  $('ex-name').textContent = sc.name;
  $('ex-back').disabled = !history.length;
  pan = { x: 0, y: 0 }; layout(); centerOn(sc.look ?? 50);
  renderHots();
  playAmb(sc.amb);
  [].concat(sc.next || []).forEach(n => { const s2 = scene(n); s2 && pickImg(s2); });   // 다음 장소 그림 미리 불러오기
  return first;
}
const box = r => `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`;
function tintOf() {
  const p = A.S.pieces || 0;
  return p >= 5 ? 'linear-gradient(180deg,rgba(80,60,140,.28),rgba(255,120,80,.18))' : p >= 4 ? 'linear-gradient(180deg,rgba(255,120,70,.24),rgba(255,180,120,.08))' : p >= 2 ? 'linear-gradient(180deg,rgba(255,200,120,.16),rgba(255,230,180,.04))' : 'transparent';
}
function fxHTML(list) {
  let h = '';
  if (list.includes('petals')) for (let i = 0; i < 9; i++) h += `<i class="petal" style="left:${(i * 11 + Math.random() * 8) % 100}%;animation-delay:${(i * 1.3).toFixed(1)}s;animation-duration:${(9 + Math.random() * 5).toFixed(1)}s">🌸</i>`;
  if (list.includes('leaves')) for (let i = 0; i < 6; i++) h += `<i class="petal leaf" style="left:${(i * 17 + 5) % 100}%;animation-delay:${(i * 2.1).toFixed(1)}s;animation-duration:${(11 + Math.random() * 5).toFixed(1)}s">🍃</i>`;
  if (list.includes('dust')) for (let i = 0; i < 14; i++) h += `<i class="mote" style="left:${Math.random() * 100}%;top:${Math.random() * 90}%;animation-delay:${(Math.random() * 6).toFixed(1)}s"></i>`;
  return h;
}

/* ---------------- 🧍 인물 배치 (positions.js) ---------------- */
let talking = null, lastNarrow = null;
const narrow = () => { const v = viewport(); return !!v && v.clientWidth < v.clientHeight; };
function placeOf(h) {
  if (h.type !== 'npc' || h.room == null) return null;
  const rid = A.roomId(h.room);
  return POS.rows.find(r => r.ep === A.ep && r.id === rid) || null;
}
function npcMode(h) {
  const p = placeOf(h); if (!p) return 'legacy';
  if (p.mode === 'full' && narrow()) return 'portrait';   // 세로 화면에서는 잘리지 않게 초상으로
  return p.mode;
}
const castSrc = (who, happy) => `../img/cast/${who}${happy ? '_happy' : ''}.webp`;
function figHTML(h, p, extraCls = '') {
  const muted = A.npcMuted(h.room), who = p.person;
  const name = A.personName(who);
  const bust = ['lopez', 'lee'].includes(who) ? 'bust' : '';   // 상반신 원화: 아래쪽을 부드럽게 흐려요
  return `<button class="hot k-npc ex-fig ${bust} ${muted ? 'mute' : ''} ${extraCls}" data-id="${h.id}" style="position:absolute;left:${p.x}%;top:${p.y}%;height:${p.h}%;transform:translate(-50%,-100%)" aria-label="${esc(name)}에게 말 걸기">
    <img src="${castSrc(who, !muted)}" alt="" draggable="false" onerror="this.onerror=null;this.src='${castSrc(who, false)}'">
    <span class="fig-tag"><b>${esc(name)}</b>${muted ? '<small>목소리를 잃었어요</small>' : ''}</span></button>`;
}
function duoHTML() {   // 다락방 화해 장면: 대화하는 동안만 Sam과 Emma가 둥근 창 아래에 함께 서요
  return `<div class="ex-fig duo" style="position:absolute;transform:translate(-50%,-100%);left:45%;top:72%;height:46%"><img src="${castSrc('sam')}" alt=""></div>
    <div class="ex-fig duo" style="position:absolute;transform:translate(-50%,-100%);left:58%;top:72%;height:39%"><img src="${castSrc('emma')}" alt=""></div>`;
}
function renderTalk(list) {
  const box = $('ex-talk'); if (!box) return;
  box.innerHTML = list.map(h => {
    const p = placeOf(h), who = p ? p.person : (h.pic || '').replace('char/', ''), muted = A.npcMuted(h.room);
    return `<button class="talk-btn ${muted ? 'mute' : ''}" data-id="${h.id}"><span class="pic tp" data-pic="char/${who}"></span><span class="tt"><b>${esc(A.personName(who))}에게 말 걸기</b>${muted ? '<small>목소리를 잃었어요</small>' : ''}</span></button>`;
  }).join('');
  box.querySelectorAll('.tp').forEach(el => A.fillPic(el, el.closest('.mute') ? el.dataset.pic : [el.dataset.pic + '_happy', el.dataset.pic], ''));
  const sc = scene(cur);
  box.querySelectorAll('.talk-btn').forEach(b => b.onclick = () => { poke(); act(sc.hots.find(h => h.id === b.dataset.id), b); });
}
function tuckFigures() {   // 대화창이 발을 가리면 대화하는 동안만 전신을 접어요 (대화창의 초상으로 대신)
  const dlg = document.getElementById('dialog'), on = dlg && !dlg.classList.contains('hidden');
  const top = on ? dlg.getBoundingClientRect().top : Infinity;
  document.querySelectorAll('#ex-stage .ex-fig').forEach(f => f.classList.toggle('tuck', on && f.getBoundingClientRect().bottom > top + 6));
}
async function talk(i) {
  talking = i; renderHots();
  try { await A.talkRoom(i); } finally { talking = null; if (A.current() === 'scr-explore') renderHots(); }
}
function autoTalk() {   // 인물을 숨긴 장면(다락방)은 들어오면 대화가 바로 시작돼요
  if (talking != null || A.current() !== 'scr-explore') return;
  const h = scene(cur).hots.find(x => x.type === 'npc' && x.room === A.S.room && npcMode(x) === 'hide');
  if (h) talk(h.room);
}

function renderHots() {
  const sc = scene(cur), layer = $('ex-stage').querySelector('.ex-hots');
  const ph = imgKey === 'placeholder', edit = editing;
  lastNarrow = narrow();
  const vis = sc.hots.filter(h => !h.show || cond(h.show)), talkList = [];
  let figs = '';
  layer.innerHTML = vis.map(h => {
    if (h.type === 'npc' && !editing) {
      const m = npcMode(h), p = placeOf(h);
      if (m === 'hide') { if (talking === h.room) figs += duoHTML(); return ''; }
      if (m === 'portrait') { talkList.push(h); return ''; }
      if (m === 'full') { figs += figHTML(h, p); return ''; }
    }
    const r = rectOf(sc, h), locked = h.lock && !cond(h.lock.open);
    const kind = h.type === 'exit' ? 'exit' : h.type === 'npc' ? 'npc' : 'obj';
    const done = h.type !== 'exit' && h.type !== 'npc' && (A.S.flags || {})['seen:' + cur + ':' + h.id];
    let inner = '';
    const muted = h.type === 'npc' && h.room != null && A.npcMuted(h.room);
    if (h.type === 'npc') { inner = `<span class="ex-npc ${muted ? 'muted' : ''}" data-pic="${h.pic || ''}" data-emoji="${h.emoji || '🙂'}"></span>`; }
    if (locked && h.lock.sign) inner += `<span class="ex-sign s-${h.lock.style || 'board'}"><b class="en">${esc(h.lock.sign)}</b>${h.lock.ko ? `<small>${esc(h.lock.ko)}</small>` : ''}</span>`;
    if (h.overlay && cond(h.overlay.when)) inner += `<img class="ex-over" src="../img/${h.overlay.img}.webp" alt="" onerror="this.remove()">`;
    const arrow = /^[←→↑↓➜]|[←→↑↓]$/.test(h.label) ? '' : '→ ';
    const label = (ph || edit || h.alwaysLabel) ? `<span class="ex-tag">${h.type === 'exit' ? arrow : ''}${esc(h.label)}</span>` : '';
    return `<button class="hot k-${kind} ${locked ? 'locked' : ''} ${done ? 'seen' : ''} ${edit ? 'edit' : ''}" style="${box(r)}" data-id="${h.id}" aria-label="${esc(h.label)}">${inner}${label}${kind !== 'npc' && !locked ? '<i class="glint"></i>' : ''}${edit ? '<i class="handle"></i>' : ''}</button>`;
  }).join('') + figs;
  renderTalk(editing ? [] : talkList);
  layer.querySelectorAll('.ex-npc').forEach(el => A.fillPic(el, el.dataset.pic ? (el.classList.contains('muted') ? el.dataset.pic : [el.dataset.pic + '_happy', el.dataset.pic]) : '', el.dataset.emoji));
  layer.querySelectorAll('.hot').forEach(b => {
    if (editing) return bindEdit(b);
    b.onclick = e => { if (dragMoved) return; e.stopPropagation(); poke(); act(sc.hots.find(h => h.id === b.dataset.id), b); };
  });
}

/* ---------------- 드래그로 둘러보기 ---------------- */
let dragMoved = false;
function bindDrag() {
  const v = viewport(); let sx = 0, sy = 0, px = 0, py = 0, down = false;
  v.addEventListener('pointerdown', e => { if (editing && e.target.closest('.hot')) return; down = true; dragMoved = false; sx = e.clientX; sy = e.clientY; px = pan.x; py = pan.y; });
  window.addEventListener('pointermove', e => {
    if (!down) return; const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) + Math.abs(dy) > 8) dragMoved = true;
    if (dragMoved) { pan.x = px + dx; pan.y = py + dy; layout(); poke(); }
  });
  window.addEventListener('pointerup', () => { down = false; setTimeout(() => dragMoved = false, 30); });
  window.addEventListener('resize', layout);
}

/* ---------------- 이동 연출 ---------------- */
async function walkTo(id, fromEl, back = false) {
  if (busy) return; busy = true; A.stopVoice();
  const st = $('ex-stage'), v = viewport();
  if (!reduce()) {
    if (fromEl && !back) { const r = fromEl.getBoundingClientRect(), s = st.getBoundingClientRect(); st.style.transformOrigin = `${r.left + r.width / 2 - s.left}px ${r.top + r.height / 2 - s.top}px`; }
    else st.style.transformOrigin = '50% 55%';
    if (!opt().noShake) v.classList.add('bob');
    st.classList.add(back ? 'leave-back' : 'leave');
    SND.steps(3);
    await wait(620);
  } else { SND.step(); $('ex-fade').classList.add('on'); await wait(180); }
  history.push(cur);
  if (back) history.pop(), history.pop();
  const first = await render(id);
  st.style.transformOrigin = '50% 50%';
  st.classList.remove('leave', 'leave-back');
  if (!reduce()) { st.classList.add(back ? 'enter-back' : 'enter'); await wait(520); st.classList.remove('enter', 'enter-back'); }
  else { $('ex-fade').classList.remove('on'); }
  v.classList.remove('bob');
  busy = false;
  const sc = scene(id);
  if (first && sc.arrive) await A.say(sc.arrive);
  if (sc.onEnter) await sc.onEnter(api2());
  autoTalk();
}
function back() { if (!history.length || busy) return; A.sfx.tap(); walkTo(history[history.length - 1], null, true); }

/* ---------------- 조사·대화·이동 ---------------- */
async function act(h, el) {
  if (!h || busy) return;
  if (h.lock && !cond(h.lock.open)) { SND.locked(); el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); return A.say(h.lock.say || [{ who: 'hiro', text: h.lock.msg || '아직은 갈 수 없어요.' }]); }
  if (h.type === 'exit') {
    if (h.sound === 'door') SND.door();
    if (h.room != null) { busy = true; if (!reduce()) { SND.steps(2); await wait(350); } busy = false; return A.enterRoom(h.room); }
    return walkTo(h.to, el);
  }
  if (h.type === 'toggle') {   // 그 자리에서 문·대문이 열리고 그림이 바뀌어요
    if (h.sound && SND[h.sound]) SND[h.sound](); setFlag(h.flag);
    busy = true; const st = $('ex-stage'); st.classList.add('swap'); await wait(reduce() ? 60 : 260);
    await render(cur); st.classList.remove('swap'); busy = false;
    if (h.after) await A.say(h.after);
    return;
  }
  if (h.type === 'toggle') {   // 그 자리에서 문·대문이 열리고 그림이 바뀌어요
    if (h.sound && SND[h.sound]) SND[h.sound](); setFlag(h.flag);
    busy = true; const st = $('ex-stage'); st.classList.add('swap'); await wait(reduce() ? 60 : 260);
    await render(cur); st.classList.remove('swap'); busy = false;
    if (h.after) await A.say(h.after);
    return;
  }
  if (h.type === 'npc') { A.sfx.tap(); return h.room != null ? talk(h.room) : A.say(h.say || []); }
  // 조사할 사물
  const seenKey = 'seen:' + cur + ':' + h.id; const firstSeen = !(A.S.flags || {})[seenKey]; setFlag(seenKey); el.classList.add('seen');
  if (h.type === 'drawer') { SND.drawer(); }
  else if (h.type === 'photo' || h.type === 'zoom' || h.type === 'sign') SND.paper();
  await inspect(h, firstSeen);
  if (h.flag) setFlag(h.flag);
  if (h.clue && firstSeen) await A.getClue(h.clue);
  if (h.after && firstSeen) await A.say(h.after);
  renderHots();
}
function inspect(h, firstSeen) {
  return new Promise(res => {
    const ov = $('ex-inspect'); const isSign = h.type === 'sign';
    const voiced = (isSign ? (h.lines || []).map(l => l.en) : [h.en, h.en2]).filter(t => t && A.hasVoice(t));   // 녹음이 있는 문장만 읽어요
    const imgHtml = h.img ? `<div class="ins-pic pic" data-pic="${h.img}" data-emoji="${h.emoji || '🔍'}"></div>` : `<div class="ins-emo">${h.emoji || '🔍'}</div>`;
    let body;
    if (h.type === 'photo') body = `<div class="flip" id="ins-flip"><div class="face front">${imgHtml}<small>눌러서 뒷면 보기 ↻</small></div><div class="face backside">${h.backImg ? `<div class="ins-pic pic half" data-pic="${h.backImg}" data-emoji="📖"></div>` : ''}<div class="ins-back en">${esc(h.back || '')}</div>${h.backKo ? `<small>${esc(h.backKo)}</small>` : ''}</div></div>`;
    else if (h.type === 'drawer') body = `<div class="drawer ${firstSeen ? '' : 'opened'}" id="ins-drawer"><div class="dr-box">🗄️</div><div class="dr-in">${imgHtml}</div></div>`;
    else if (isSign) body = `<div class="ins-sign">${(h.lines || []).map(l => `<div class="sg-line"><span class="en">${esc(l.en)}</span>${l.ko && A.level() === 1 ? `<small>${esc(l.ko)}</small>` : ''}</div>`).join('')}</div>`;
    else body = imgHtml;
    ov.innerHTML = `<div class="ins-box"><div class="ins-title">${esc(h.title || h.label)}</div>${body}
      ${h.text ? `<div class="ins-text">${esc(h.text)}</div>` : ''}
      ${h.en ? [h.en, h.en2].filter(Boolean).map(t => `<div class="ins-en en">${esc(t)}</div>`).join('') + (A.level() === 1 ? (() => { const ko = [h.en, h.en2].filter(Boolean).map(t => A.koOf(t)).filter(Boolean).join(' '); const k = ko || h.enKo; return k ? `<div class="ins-text">${esc(k)}</div>` : ''; })() : '') : ''}
      <div class="ins-btns">${voiced.length ? '<button class="btn listen" data-read>🔊 읽어 주기</button>' : ''}<button class="btn gold" data-close>닫기</button></div></div>`;
    ov.classList.remove('hidden'); ov.classList.add('pop');
    ov.querySelectorAll('[data-pic]').forEach(el => A.fillPic(el, el.dataset.pic, el.dataset.emoji));
    const flip = $('ins-flip'); if (flip) flip.onclick = () => { SND.paper(); flip.classList.toggle('flipped'); };
    const dr = $('ins-drawer'); if (dr && firstSeen) setTimeout(() => dr.classList.add('opened'), 250);
    const rd = ov.querySelector('[data-read]'); if (rd) rd.onclick = async () => { const texts = voiced; for (const t of texts) await A.sayEnglish(t); };
    ov.querySelector('[data-close]').onclick = () => { A.sfx.tap(); A.stopVoice(); ov.classList.add('hidden'); res(); };
    if (!isSign && voiced.length && firstSeen) setTimeout(async () => { for (const t of voiced) await A.sayEnglish(t); }, 400);
  });
}

/* ---------------- 히로 힌트 · 방치 안내 ---------------- */
function goal() { return X.goal(A.S); }   // { scene, hot } 지금 가야 할 곳
function nextHotToward(target) {
  if (target.scene === cur) return target.hot;
  // 장면 연결(열린 길)로 최단 경로를 찾아 첫 출구를 알려줘요
  const q = [[cur, null]], seen = new Set([cur]);
  while (q.length) {
    const [id, firstHot] = q.shift(); const sc = scene(id);
    for (const h of sc.hots) {
      if (h.type !== 'exit' || !h.to || seen.has(h.to) || (h.lock && !cond(h.lock.open)) || (h.show && !cond(h.show))) continue;
      const f = firstHot || h.id; if (h.to === target.scene) return f; seen.add(h.to); q.push([h.to, f]);
    }
  }
  return null;
}
function pulse(hotId) {
  const tb = document.querySelector(`#ex-talk [data-id="${hotId}"]`);
  if (tb) { tb.classList.remove('guide'); void tb.offsetWidth; tb.classList.add('guide'); setTimeout(() => tb.classList.remove('guide'), 5200); return true; }
  const el = $('ex-stage').querySelector(`.hot[data-id="${hotId}"]`); if (!el) return false;
  el.classList.remove('guide'); void el.offsetWidth; el.classList.add('guide');
  const hh = scene(cur).hots.find(h => h.id === hotId), p = el.classList.contains('ex-fig') ? placeOf(hh) : null;
  if (p) centerOn(p.x); else { const r = rectOf(scene(cur), hh); centerOn(r[0] + r[2] / 2); }
  setTimeout(() => el.classList.remove('guide'), 5200);
  return true;
}
async function hint() {
  const g = goal(); const id = nextHotToward(g);
  const h = id && scene(cur).hots.find(x => x.id === id);
  if (h && h.type === 'npc' && npcMode(h) === 'hide') { await A.say([{ who: 'hiro', text: `💡 ${g.msg || '이야기를 들어 봐요!'}` }]); return talk(h.room); }
  if (!h) return A.say([{ who: 'hiro', text: '주변을 끌어서 둘러보고 반짝이는 곳을 눌러 봐요!' }]);
  pulse(id);
  return A.say([{ who: 'hiro', text: g.msg && g.scene === cur && id === g.hot ? `💡 ${g.msg}` : `💡 ${h.type === 'exit' ? `"${h.label}" 쪽으로 가 봐요! 반짝이는 곳이에요.` : `"${h.label}"을(를) 눌러 봐요!`}` }]);
}
function poke() { lastAct = Date.now(); }
function idleLoop() {
  clearInterval(idleT);
  idleT = setInterval(() => {
    if (A.current() !== 'scr-explore' || busy || document.hidden || !$('ex-inspect').classList.contains('hidden') || A.dialogOpen()) { lastAct = Math.max(lastAct, Date.now() - 1000); return; }
    if (Date.now() - lastAct > 25000) { lastAct = Date.now(); const id = nextHotToward(goal()); if (id) pulse(id); }
  }, 2000);
}

/* ---------------- 📐 클릭 영역 편집 (테스터용) ---------------- */
let editing = false;
function toggleEdit() { editing = !editing; $('ex-edit').classList.toggle('on', editing); $('ex-copy').classList.toggle('hidden', !editing); renderHots(); A.toast(editing ? '📐 영역을 끌어서 옮기고, 오른쪽 아래 모서리로 크기를 바꿔요' : '편집을 마쳤어요 (이 기기에 저장됨)'); }
function bindEdit(b) {
  const st = $('ex-stage'); const sc = scene(cur); const h = sc.hots.find(x => x.id === b.dataset.id);
  b.onpointerdown = e => {
    e.preventDefault(); e.stopPropagation();
    const resize = e.target.classList.contains('handle'); const r0 = rectOf(sc, h).slice(); const sx = e.clientX, sy = e.clientY;
    const W = st.offsetWidth, H = st.offsetHeight;
    const move = ev => {
      const dx = (ev.clientX - sx) / W * 100, dy = (ev.clientY - sy) / H * 100;
      const r = resize ? [r0[0], r0[1], Math.max(2, r0[2] + dx), Math.max(2, r0[3] + dy)] : [r0[0] + dx, r0[1] + dy, r0[2], r0[3]];
      const rr = r.map(n => Math.round(n * 10) / 10); Object.assign(b.style, { left: rr[0] + '%', top: rr[1] + '%', width: rr[2] + '%', height: rr[3] + '%' }); b._r = rr;
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); if (b._r) { const o = overrides(); o[`${cur}:${imgKey}:${h.id}`] = b._r; set('explore-rects', o); } };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
}
function copyRects() {
  const sc = scene(cur); const out = {};
  sc.hots.forEach(h => out[h.id] = rectOf(sc, h));
  const txt = `// 장면 ${cur} · 그림 ${imgKey}\n` + JSON.stringify(out);
  navigator.clipboard?.writeText(txt).then(() => A.toast('📋 좌표를 복사했어요. 채팅에 붙여 넣어 주세요!'), () => prompt('좌표를 복사하세요', txt));
}

/* ---------------- 설정 창 ---------------- */
function openSettings() {
  const o = opt(), ov = $('ex-inspect');
  ov.innerHTML = `<div class="ins-box"><div class="ins-title">⚙️ 탐험 설정</div>
    <label class="opt-row"><input type="checkbox" data-o="fast" ${o.fast ? 'checked' : ''}> 이동 연출 생략 (빠르게 장면 바꾸기)</label>
    <label class="opt-row"><input type="checkbox" data-o="noShake" ${o.noShake ? 'checked' : ''}> 화면 흔들림 끄기</label>
    <label class="opt-row"><input type="checkbox" data-o="noAmb" ${o.noAmb ? 'checked' : ''}> 환경음(파도·새소리) 끄기</label>
    <div class="ins-btns"><button class="btn gold" data-close>닫기</button></div></div>`;
  ov.classList.remove('hidden');
  ov.querySelectorAll('[data-o]').forEach(c => c.onchange = () => { setOpt({ [c.dataset.o]: c.checked }); if (c.dataset.o === 'noAmb') { stopAmb(); if (!c.checked) playAmb(scene(cur).amb); } });
  ov.querySelector('[data-close]').onclick = () => ov.classList.add('hidden');
}

/* ---------------- 공개 함수 ---------------- */
function api2() { return { say: A.say, hiro: t => A.say([{ who: 'hiro', text: t }]), S: A.S, flag: setFlag, cond }; }
export function initExplore(api, data) {
  A = api; X = data;
  $('ex-back').onclick = back;
  $('ex-hint').onclick = () => { A.sfx.tap(); poke(); hint(); };
  $('ex-note').onclick = () => A.openNotebook();
  $('ex-gear').onclick = () => { A.sfx.tap(); openSettings(); };
  $('ex-edit').onclick = toggleEdit; $('ex-copy').onclick = copyRects;
  if (A.tester) $('ex-edit').classList.remove('hidden');
  bindDrag(); idleLoop();
  const dlg = document.getElementById('dialog');
  if (dlg) new MutationObserver(() => requestAnimationFrame(tuckFigures)).observe(dlg, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAmb(); else if (A.current() === 'scr-explore' && cur) playAmb(scene(cur).amb); });
}
export async function showExplore(id) {
  id = id || A.S.scene || X.start;
  await A.go('scr-explore', async () => { A.renderPieces(); await render(id); });
  poke();
  const sc = scene(id);
  if (!A.S.exploreIntro) { A.S.exploreIntro = true; A.save(); await A.say(X.intro || []); }
  else if (sc.arriveAgain) await A.say(sc.arriveAgain);
  autoTalk();
}
export function leaveExplore() { stopAmb(); }
export function exploreHint() { return hint(); }
export function refreshExplore() { if (cur && A.current() === 'scr-explore') renderHots(); }
