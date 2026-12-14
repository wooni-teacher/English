// 💾 기기 저장 (서버 연동 없음) — 영어 허브 전체가 같이 써요
const KEY = 'english-hub-v1';
function read() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') return s; } catch (e) {} return {}; }
function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

export function getAll() { return read(); }
export function get(key, dflt = null) { const s = read(); return key in s ? s[key] : dflt; }
export function set(key, val) { const s = read(); s[key] = val; write(s); }
export function patch(key, obj) { const s = read(); s[key] = Object.assign({}, s[key] || {}, obj); write(s); return s[key]; }

// 🧪 테스터 모드: 모든 탄·방이 열리고, 말하기는 버튼 하나로 통과해요
export function isTester() { try { return localStorage.getItem('english-tester') === '1'; } catch (e) { return false; } }
export function setTester(on) { try { localStorage.setItem('english-tester', on ? '1' : '0'); } catch (e) {} }
