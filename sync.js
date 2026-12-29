'use strict';
/* ---------- حساب جوجل وحفظ البيانات (اختياري) ----------
   مفتاح الويب ده عام بطبيعته؛ اللي بيحمي البيانات هو firestore.rules */
const FB = { apiKey: 'AIzaSyBFScxhiQtQ9xA5yf1WY4u6QbXcA95d5tY', authDomain: 'mozakrty-mizoo.firebaseapp.com', projectId: 'mozakrty-mizoo', storageBucket: 'mozakrty-mizoo.firebasestorage.app', messagingSenderId: '1074157748863' };
/* حساب صاحبة الموقع: ليه زرار الزوار بس، ونفس الرقم في firestore.rules */
const OWNER = 'ccXqKEkITFUpUuGbiA3kBFqKcmS2';
const SDK = 'https://www.gstatic.com/firebasejs/12.6.0/firebase-', HOME = 'https://mozakrty-mizoo.web.app/';
/* اللي بيتحفظ على الحساب. التايمر والخلفية والوضع الليلي بيفضلوا خاصين بكل جهاز */
const KEYS = ['name', 'g', 'city', 'focus', 'brk', 'tsubj', 'tasks', 'subjects', 'exams', 'lessons', 'cards', 'notes', 'log', 'pages', 'dhikr', 'adh', 'wardGoal', 'last', 'reciter', 'size', 'ev', 'sunan', 'rem', 'auto', 'qy', 'hadj', 'nick', 'board'];

/* ---------- دمج ثلاثي: الأصل المشترك، ونسخة الجهاز، ونسخة الحساب ---------- */
const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const canon = x => Array.isArray(x) ? '[' + x.map(canon).join() + ']' : isObj(x) ? '{' + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(x[k])).join() + '}' : JSON.stringify(x === undefined ? null : x);
const same = (a, b) => (a === undefined) === (b === undefined) && canon(a) === canon(b);
function merge3(b, l, r, key, first) {
  if (same(l, r) || same(l, b)) return r;
  if (same(r, b)) return l;
  if (l === undefined) return r; if (r === undefined) return l;
  if (Array.isArray(l) && Array.isArray(r)) {
    const B = Array.isArray(b) ? b : [];
    if (key === 'log') return [...r, ...l.slice(B.length)];
    if ([...l, ...r].every(x => isObj(x) && x.id)) {
      const by = L => new Map(L.map(x => [x.id, x])), mb = by(B), ml = by(l), mr = by(r), ids = [...new Set([...mr.keys(), ...ml.keys()])];
      return ids.map(i => merge3(mb.get(i), ml.get(i), mr.get(i), '', first)).filter(x => x !== undefined);
    }
    return [...new Set([...l, ...r])].filter(x => !(B.includes(x) && !(l.includes(x) && r.includes(x))));
  }
  if (isObj(l) && isObj(r)) {
    const o = {}, B = isObj(b) ? b : {};
    for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) { const v = merge3(B[k], l[k], r[k], k, first); if (v !== undefined) o[k] = v; }
    return o;
  }
  return first ? r : l;
}

/* ---------- المزامنة ---------- */
const clone = x => JSON.parse(JSON.stringify(x));
const pick = () => { const o = {}; for (const k of KEYS) if (S[k] !== undefined) o[k] = S[k]; return clone(o); };
const blank = () => { const o = {}; for (const k of KEYS) if (DEF[k] !== undefined) o[k] = DEF[k]; o.ev = {}; return clone(o); };
let meta = null, acUser = null, fb = null, cloud = null, busy = false, again = false, dirtyT, acState = 'off', acErr = '';
try { meta = JSON.parse(localStorage.getItem('ghars_sync')); } catch { }
const setMeta = m => { meta = m; try { m ? localStorage.setItem('ghars_sync', JSON.stringify(m)) : localStorage.removeItem('ghars_sync'); } catch { } };
const typing = () => { const e = document.activeElement; return !!e && /^(TEXTAREA|INPUT)$/.test(e.tagName) && !['checkbox', 'file'].includes(e.type); };
function setSt(s, err = '') { acState = s; acErr = err; drawAcct(); }
window.cloudDirty = () => { if (!acUser) return; clearTimeout(dirtyT); dirtyT = setTimeout(syncNow, 3000); };
function applyData(d) {
  for (const k of KEYS) if (d[k] !== undefined) S[k] = d[k];
  try { localStorage.setItem('ghars', JSON.stringify(S)); } catch { }
  if (asking && S.g != null) { asking = false; $('#mizoH .bub').hidden = true; tick(); }
  shown = total(); $('#city').value = S.city; renderAll(); strip(); drawTree(); if (S.prayers && S.prayers.c !== S.city) loadPrayers();
  if (cur && !hz) renderReader(); if (adSet !== 'sib') drawAdh();
}
async function syncNow() {
  if (!cloud || !acUser) return; if (busy) { again = true; return; } busy = true; clearTimeout(dirtyT); setSt('saving');
  try {
    const first = !meta, base = meta ? meta.base : blank(), local = pick(), uid = acUser.uid; let merged;
    await cloud(remote => { merged = remote ? merge3(base, local, remote, '', first) : local; return remote && same(merged, remote) ? null : merged; });
    if (!acUser || acUser.uid !== uid) return;
    const now = pick(), fin = merge3(local, now, merged, '', false);
    if (!same(fin, now) && typing()) { setMeta({ uid, base: local }); document.activeElement.addEventListener('blur', () => setTimeout(syncNow, 200), { once: true }); }
    else { if (!same(fin, now)) applyData(fin); setMeta({ uid, base: merged }); if (!same(pick(), merged)) again = true; }
    setSt('ok');
  } catch (e) { console.warn('sync', e.code || e.message); setSt('err', /permission|not-found/.test(e.code || '') ? 'الحفظ على الحساب لسه مش متفعل. بياناتك محفوظة على الجهاز.' : 'هنحفظ أول ما النت يرجع. بياناتك على الجهاز لحد وقتها.'); clearTimeout(dirtyT); dirtyT = setTimeout(syncNow, 45000); }
  finally { busy = false; if (again) { again = false; window.cloudDirty(); } }
}
addEventListener('online', () => syncNow());
document.addEventListener('visibilitychange', () => { if (acUser) syncNow(); });

/* ---------- Firebase ---------- */
let sdkP = null;
function loadSdk() {
  return sdkP = sdkP || Promise.all(['app.js', 'auth.js', 'firestore-lite.js'].map(f => import(SDK + f))).then(([A, U, F]) => {
    const app = A.initializeApp(FB); fb = { U, F, auth: U.getAuth(app), db: F.getFirestore(app) };
    U.onAuthStateChanged(fb.auth, onUser); return fb;
  }).catch(e => { sdkP = null; throw e; });
}
const myDoc = () => fb.F.doc(fb.db, 'users', acUser.uid);
async function onUser(u) {
  acUser = u; if (!u) { cloud = null; return setSt('off'); }
  /* حساب تاني على نفس الجهاز: بيانات الحساب اللي قبله ما تختلطش بيه */
  if (meta && meta.uid !== u.uid) { applyData({ ...blank(), sunan: [], rem: [], qy: {}, hadj: 0, nick: '', board: { on: false } }); setMeta({ uid: u.uid, base: pick() }); }
  cloud = f => fb.F.runTransaction(fb.db, async tx => { const ref = myDoc(), s = await tx.get(ref), out = f(s.exists() ? JSON.parse(s.data().data) : null); if (out) tx.set(ref, { data: JSON.stringify(out), at: Date.now() }); });
  if (window.onAcct) window.onAcct();
  window.countMember?.().catch(() => { }); await syncNow(); renderRoom(); if (CUR.together === 'board' && !$('#together').hidden) renderBoard();
  const rc = sessionStorage.getItem('ghars_room'); if (rc && !room) enterRoom(rc); if (S.board.on) window.boardDirty();
}
const AUTH_ERR = { 'auth/operation-not-allowed': 'التسجيل بجوجل لسه مش متفعل.', 'auth/configuration-not-found': 'التسجيل بجوجل لسه مش متفعل.', 'auth/popup-blocked': 'المتصفح منع نافذة جوجل. اسمح بالنوافذ المنبثقة وجرب تاني.', 'auth/network-request-failed': 'النت فاصل. نجرب تاني بعد شوية.' };
ACT.acIn = async () => {
  if (!fb) return; acErr = ''; drawAcct();
  try { const p = new fb.U.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await fb.U.signInWithPopup(fb.auth, p); $('#acDlg').close(); say(`أهلًا${nm()}! بياناتنا بقت محفوظة على حسابك.`, 'happy'); }
  catch (e) { if (/popup-closed|cancelled-popup/.test(e.code)) return; setSt('off', e.code === 'auth/unauthorized-domain' ? 'domain' : AUTH_ERR[e.code] || 'التسجيل ما كملش. نجرب تاني.'); }
};
async function wipeLocal() { localStorage.removeItem('ghars'); setMeta(null); await store('readwrite', s => s.delete('bg')).catch(() => { }); location.hash = ''; location.reload(); }
let sure = '';
ACT.acOut = async () => {
  if (sure !== 'out') { sure = 'out'; return drawAcct(); }
  sure = ''; await syncNow(); if (acState !== 'ok') return; await leaveRoom(); await fb.U.signOut(fb.auth); await wipeLocal();
};
ACT.acDel = async () => {
  if (sure !== 'del') { sure = 'del'; return drawAcct(); } sure = '';
  try { const u = fb.auth.currentUser; await fb.U.reauthenticateWithPopup(u, new fb.U.GoogleAuthProvider()); await leaveRoom(); await window.wipeBoard(); S.board = { on: false }; await fb.F.deleteDoc(myDoc()); await fb.F.deleteDoc(fb.F.doc(fb.db, 'members', u.uid)).catch(() => { }); localStorage.removeItem('ghars_m'); cloud = null; save(); await fb.U.deleteUser(u); setMeta(null); toast('الحساب وبياناته اتمسحوا من السحابة. نسخة الجهاز ده لسه موجودة'); }
  catch (e) { if (!/popup-closed|cancelled-popup/.test(e.code)) setSt(acState, 'المسح ما كملش. نجرب تاني.'); }
};
ACT.acNo = () => { sure = ''; drawAcct(); };
ACT.acSync = () => syncNow();
ACT.acClose = () => $('#acDlg').close();
ACT.account = () => { sure = ''; drawAcct(); if (!$('#acDlg').open) $('#acDlg').showModal(); if (!fb) loadSdk().then(drawAcct).catch(() => setSt('off', AUTH_ERR['auth/network-request-failed'])); };
const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.600 20H24v8h11.300A12 12 0 1 1 32 15l5.700-5.700A20 20 0 1 0 43.600 20Z"/><path fill="#FF3D00" d="m6.300 14.700 6.600 4.800A12 12 0 0 1 32 15l5.700-5.700A20 20 0 0 0 6.300 14.700Z"/><path fill="#4CAF50" d="M24 44a20 20 0 0 0 13.400-5.200l-6.200-5.200A12 12 0 0 1 12.700 28l-6.500 5A20 20 0 0 0 24 44Z"/><path fill="#1976D2" d="M43.600 20H24v8h11.300a12 12 0 0 1-4.100 5.600l6.200 5.200C37 39.200 44 34 44 24a20 20 0 0 0-.4-4Z"/></svg>';
function drawAcct() {
  const pic = acUser && acUser.photoURL && /^https:/.test(acUser.photoURL) ? `<img src="${esc(acUser.photoURL)}" alt="" referrerpolicy="no-referrer">` : '';
  $('#acct').innerHTML = acUser ? `<span class="av">${pic || `<b>${esc((acUser.displayName || acUser.email || '؟')[0])}</b>`}</span><i class="${acState}"></i>` : `<span class="gi">${G}</span><b>تسجيل الدخول</b>`;
  $('#acct').classList.toggle('in', !!acUser); $('#acct').setAttribute('aria-label', acUser ? 'حسابي' : 'تسجيل الدخول');
  const err = acErr === 'domain' ? `<p class="ace">التسجيل شغال على <a href="${HOME}">mozakrty-mizoo.web.app</a></p>` : acErr ? `<p class="ace">${esc(acErr)}</p>` : '';
  const ask2 = (t, act, b) => `<div class="acq"><p>${t}</p><button data-act="${act}">${b}</button> <button class="alt" data-act="acNo">رجوع</button></div>`;
  $('#acDlg').innerHTML = '<button class="quiet mx" data-act="acClose">إغلاق</button>' + (acUser
    ? `<div class="face big">${pic || `<span>${esc((acUser.displayName || acUser.email || '؟')[0])}</span>`}</div><h2>${esc(acUser.displayName || '')}</h2><p class="hint" dir="ltr">${esc(acUser.email || '')}</p><p class="hint">صاحبة الموقع بتشوف اسمك وإيميلك.</p><p class="acs ${acState}">${acState === 'saving' ? 'بنحفظ…' : acState === 'err' ? 'لسه ما اتحفظش' : 'كل حاجة محفوظة ✓'}</p>${err}`
      + (sure === 'out' ? ask2('بياناتك محفوظة على حسابك، وهتتشال من الجهاز ده بس.', 'acOut', 'تسجيل الخروج') : sure === 'del' ? ask2('هيتمسح الحساب وكل اللي محفوظ عليه من السحابة، ومش هينفع يرجع.', 'acDel', 'مسح نهائي') : '<div class="after" style="justify-content:center"><button data-act="acSync">حفظ دلوقتي</button><button class="alt" data-act="acOut">تسجيل الخروج</button></div>' + (acUser.uid === OWNER ? '<button class="vb" data-act="stats"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V11h4v9H4Zm6 0V4h4v16h-4Zm6 0v-6h4v6h-4Z"/></svg>زوار الموقع</button>' : '') + '<button class="quiet" data-act="acDel">مسح حسابي وبياناتي</button>')
    : `<div class="mizo rmz" data-m="wave">${MIZO}</div><h2>نحفظ بياناتك؟</h2><p class="hint">بحساب جوجل، نقاطك ومهامك ونوتاتك وعباداتك بتفضل محفوظة، وتظهر على الموبايل والكمبيوتر.</p><p class="hint">بالتسجيل، صاحبة الموقع بتشوف اسمك وإيميلك.</p>${err}<button class="gb" data-act="acIn" ${fb ? '' : 'disabled'}>${G}<span>${fb ? 'الدخول بحساب جوجل' : 'لحظة…'}</span></button><p class="hint">مهامك ونوتاتك وعباداتك محدش غيرك يقدر يفتحها من الموقع. ومن غير تسجيل كل حاجة شغالة عادي.</p>`);
}
$('#acDlg').addEventListener('click', e => { if (e.target.id === 'acDlg') e.target.close(); });
drawAcct(); if (meta) loadSdk().catch(() => { });
