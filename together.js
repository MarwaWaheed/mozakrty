'use strict';
/* ---------- سوا: روم مذاكرة من غير كلام، وترتيب بالنقاط ---------- */
const NICK = 16, who = () => window.cloudDirty ? acUser : null;
const cleanNick = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, NICK);
const RNAME = 24, cleanRoom = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, RNAME), roomTitle = (r, n) => cleanRoom(r) || cleanRoom(`${EN ? 'Room of' : 'روم'} ${cleanNick(n)}`);
const nick = () => cleanNick(S.nick || S.name) || (EN ? 'Little Mizo' : 'ميزو صغير');
const needIn = t => `<div class="needin"><div class="mizo" data-m="wave">${MIZO}</div><p>${t}</p><button data-act="account">تسجيل الدخول</button></div>`;
const hue = u => [...u].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
const pal = u => `filter:hue-rotate(${hue(u)}deg)`;

/* ===== الروم ===== */
const OUT_MSG = 'صاحب الروم أنهى المشاركة في الروم ده.';
let rt = null, room = null, roomErr = '';
async function realtime() { if (!fb) await loadSdk(); if (!rt) { const F = await import(SDK + 'firestore.js'); rt = { F, db: F.getFirestore(fb.auth.app) }; } return rt; }
const newCode = () => [...crypto.getRandomValues(new Uint8Array(6))].map(b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('');
/* ساعات الأجهزة ممكن تكون غلط، فكل أوقات الروم بساعة السيرفر: off هو الفرق بينها وبين ساعة الجهاز */
let off = 0, offP = null; const srvNow = () => Date.now() + off;
const syncClock = () => offP = offP || fetch(`robots.txt?${Date.now()}`, { method: 'HEAD', cache: 'no-store' }).then(r => { const d = Date.parse(r.headers.get('date')) + 500 - Date.now(); off = Math.abs(d) > 5000 ? d : 0; }).catch(() => { offP = null; });
const myState = () => { const T = S.timer; return { n: nick(), st: T.ends ? T.mode : 'idle', ends: T.ends ? T.ends + off : 0, at: srvNow(), td: myTodo().map(x => (x.x ? '1' : '0') + x.t) }; };
let sig = '', beat = 0, naming = false;
async function enterRoom(code, make, title) {
  roomErr = ''; renderRoom('بنفتح الروم…');
  try {
    const [{ F, db: d }] = await Promise.all([realtime(), syncClock()]), u = acUser.uid, ref = F.doc(d, 'rooms', code);
    if (make) await F.setDoc(ref, { host: u, at: srvNow(), pub: make === 'pub', nm: roomTitle(title, nick()) }); else { const s = await F.getDoc(ref); if (!s.exists()) throw Object.assign(Error(), { code: 'no-room' }); if ((s.data().out || []).includes(u)) throw Object.assign(Error(), { code: 'out' }); }
    await F.setDoc(F.doc(ref, 'm', u), myState());
    room = { code, ref, M: [], t: null, host: make ? u : '', pub: false, nm: '', off: [], got: {} }; oSig = ''; sessionStorage.setItem('ghars_room', code);
    room.off.push(F.onSnapshot(ref, s => { if (!room) return; if (!s.exists()) return leaveRoom(true); const v = s.data(); if ((v.out || []).includes(u)) { roomErr = OUT_MSG; return leaveRoom(true); } if (room.host && room.host !== u && v.host === u) { oSig = ''; say('صاحب الروم خرج، وبقيت مسؤوليتنا دلوقتي.', 'wave'); } room.host = v.host; room.nm = cleanRoom(v.nm); room.pub = v.pub === true; onShared(v.t); renderRoom(); }, roomLost));
    room.off.push(F.onSnapshot(F.collection(ref, 'm'), s => { if (!room) return; const old = room.M; room.M = s.docs.map(x => ({ id: x.id, ...x.data() })).sort((a, b) => a.id < b.id ? -1 : 1); if (room.seen) arrivals(old, u); if (room.seen && !room.M.some(x => x.id === u)) return leaveRoom(true); room.seen = true; renderRoom(); }, roomLost));
    renderRoom();
  } catch (e) { room = null; roomErr = e.code === 'out' ? OUT_MSG : e.code === 'no-room' ? 'مفيش روم بالكود ده. نراجع الحروف.' : /permission/.test(e.code || '') ? 'الروم لسه مش متفعل على الموقع.' : 'الروم ما اتفتحش. ممكن النت يكون فاصل.'; sessionStorage.removeItem('ghars_room'); renderRoom(); }
}
/* أي تجديد يوصلنا واحنا جوه معناه إن صاحبه موجود، مهما كانت ساعته */
function arrivals(old, u) {
  for (const x of room.M) { if (x.id === u) continue; const o = old.find(y => y.id === x.id), was = o && liveOf({ ...room, M: [o] }).length; if (o && o.at === x.at) continue; room.got[x.id] = Date.now(); if (!was) say(`أهلًا ${cleanNick(x.n)}! بقينا ${ar(liveOf(room).length)} في الروم.`, 'wave'); else if (doneN(x) > doneN(o)) say(`مهمة خلصت عند ${cleanNick(x.n)}. برافو!`, 'happy'); }
}
const roomLost = () => { if (room) { roomErr = 'الاتصال بالروم اتقطع.'; leaveRoom(true); } };
/* جلسة مشتركة: كل واحد تايمره بيمشي مع الروم، ونقاطه على الوقت اللي حضره بس */
function onShared(t) {
  if (!t || (room.t && room.t.ends === t.ends)) return; room.t = t; const mine = t.ends - off, l = mine - Date.now(); if (!(l >= 6e4 && l <= 111e5)) return;
  if (S.timer.ends && Math.abs(S.timer.ends - mine) < 2000) return;
  const dur = Math.floor(l / 6e4) * 6e4; S.timer = { mode: 'focus', dur, left: dur, ends: mine }; save(); tick(); say('الجلسة بدأت. كلنا مع بعض!', 'study');
}
ACT.roomNew = () => { const t = $('#rnew')?.value; if (saveNick('#rnick')) enterRoom(newCode(), 'pub', t); };
/* ===== قايمة الرومات =====
   كل روم شغال له كارت صغير في open: اسمه وصاحبه والعدد ووقت الجلسة. بيظهر فورًا لكل اللي مسجلين، وبيفضل ربع ساعة بعد آخر تجديد
   (الموبايل المقفول ما بيجددش) أو لحد ما الجلسة تخلص، وبيتشال أول ما آخر واحد يخرج.
   المفتوح كارته بكود الروم وأي حد جوه بيجدده. واللي بالكود كارته برقم صاحبه وعليه قفل، والكود نفسه ما بيتنشرش. */
const OPEN_MAX = 10, awake = (r, x) => x.id === acUser.uid || srvNow() - x.at < 24e4 || Date.now() - (r.got[x.id] || 0) < 24e4;
/* اللي قفل الشاشة وهو بيذاكر بيفضل ظاهر لحد ما وقته يخلص */
const liveOf = r => r.M.filter(x => awake(r, x) || (x.st !== 'idle' && x.ends > srvNow() && x.ends < srvNow() + 111e5));
const OPEN_KEEP = 9e5;
let oSig = '', oBeat = 0, openAt = 0, openR = null, oHtml = '', oSub = null, oBusy = false, oDraw = 0;
const openRef = (r, pub = r.pub) => rt.F.doc(rt.db, 'open', pub ? r.code : acUser.uid), hostOf = r => cleanNick(r.M.find(x => x.id === r.host)?.n) || nick();
function openBeat() {
  if (!room.seen || !room.host) return; const L = liveOf(room), me = acUser.uid; keepHost(L); if (room.pub ? L.find(x => awake(room, x))?.id !== me : room.host !== me) return;
  const now = Date.now(), n = hostOf(room), v = { n, r: roomTitle(room.nm, n), c: Math.min(L.length, 50), ends: room.t && room.t.ends > srvNow() ? room.t.ends : 0, lock: !room.pub }, k = `${v.n}|${v.r}|${v.c}|${v.ends}|${v.lock}`;
  if (k === oSig && now - oBeat < 9e4) return; oSig = k; oBeat = now; rt.F.setDoc(openRef(room), { ...v, at: rt.F.serverTimestamp() }).catch(() => { oBeat = now - 8e4; });
}
/* لو صاحب الروم اختفى من غير ما يعمل خروج، أول واحد موجود بيستلم بدل ما الروم يقف */
function keepHost(L) {
  if (L.some(x => x.id === room.host)) { room.gone = 0; return; } const now = Date.now(); room.gone = room.gone || now;
  if (now - room.gone < (L.length === 1 ? 5e3 : 6e4) || L.find(x => awake(room, x))?.id !== acUser.uid) return; room.gone = now; rt.F.updateDoc(room.ref, { host: acUser.uid }).catch(() => { });
}
/* القايمة متوصلة مباشرة طول ما هي قدامنا بس، عشان الروم الجديد يظهر في ساعتها */
const stopOpen = () => { if (oSub) oSub(); oSub = null; };
async function watchOpen() {
  if (oSub || oBusy || Date.now() - openAt < 0) return; oBusy = true; const fail = () => { stopOpen(); openR = 'err'; openAt = Date.now() + 15e3; drawOpen(); };
  try {
    const [{ F, db: d }] = await Promise.all([realtime(), syncClock()]);
    oSub = F.onSnapshot(F.query(F.collection(d, 'open'), F.where('at', '>', new Date(srvNow() - 111e5)), F.orderBy('at', 'desc'), F.limit(50)), s => { openR = s.docs.map(x => ({ id: x.id, ...x.data({ serverTimestamps: 'estimate' }) })); drawOpen(); }, fail);
  } catch { fail(); } finally { oBusy = false; }
}
const liveCard = x => x.at && (x.lock === true || /^[A-Z0-9]{6}$/.test(x.id)) && x.c > 0 && (srvNow() - x.at.toMillis() < OPEN_KEEP || (x.ends > srvNow() && x.ends < srvNow() + 111e5));
function drawOpen() {
  const b = $('#openList'); if (!b) return; oDraw = Date.now(); const own = room ? [room.code, room.host === acUser.uid && !room.pub ? acUser.uid : ''] : [], R = Array.isArray(openR) ? openR.filter(x => liveCard(x) && !own.includes(x.id)) : openR;
  const h = !R ? '<p class="hint">بندوّر على روم مفتوح…</p>' : R === 'err' ? '<p class="ace">القايمة مش متاحة دلوقتي.</p>' : !R.length ? `<p class="hint">${room ? 'مفيش رومات تانية دلوقتي.' : 'مفيش روم مفتوح دلوقتي. نفتح أول واحد؟'}</p>`
    : `<ul class="ol">${R.map(x => { const on = x.ends > srvNow(), full = x.c >= OPEN_MAX; return `<li><span class="mizo" data-m="${on ? 'study' : 'idle'}" style="${pal(x.id)}">${MIZO}</span><div><b data-raw>${esc(roomTitle(x.r, x.n))}</b><small><span>صاحب الروم:</span> <span data-raw>${esc(cleanNick(x.n))}</span></small><small>${many(+x.c || 1, 'واحد', 'اتنين', 'أشخاص')} في الروم</small><small>${on ? `<span>بيذاكروا، فاضل</span> <i data-ends="${+x.ends || 0}"></i>` : 'لسه الجلسة ما بدأتش'}</small></div>${x.lock ? '<button class="alt" data-act="roomCode" aria-label="دخول بالكود">🔒 بالكود</button>' : full ? '<em>مكتمل</em>' : `<button data-act="roomJoin" data-id="${x.id}">دخول</button>`}</li>`; }).join('')}</ul>`;
  if (h !== oHtml || !b.firstChild) { oHtml = h; b.innerHTML = h; } clocks();
}
ACT.roomJoin = async d => { if (!saveNick('#rnick')) return; if (room) await leaveRoom(); enterRoom(d.id); };
ACT.roomCode = () => { const i = $('#roomBox [name=c]'); if (!i) return toast('الروم ده بالكود. نخرج من هنا الأول ونكتب الكود.'); i.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); i.focus({ preventScroll: true }); toast('الروم ده بالكود. نطلبه من صاحبه ونكتبه هنا.'); };
ACT.openRe = () => { stopOpen(); openAt = 0; openR = null; drawOpen(); watchOpen(); };
ACT.roomPub = async () => { if (!room || room.host !== acUser.uid) return; const r = room, on = !r.pub; try { await rt.F.updateDoc(r.ref, { pub: on }); oSig = ''; await rt.F.deleteDoc(openRef(r, !on)).catch(() => { }); toast(on ? 'الروم بقى مفتوح للكل' : 'الروم بقى بالكود بس'); } catch { toast('التغيير ما تمش، نجرب تاني'); } };
document.addEventListener('submit', e => { if (e.target.dataset.tg !== 'join') return; e.preventDefault(); const c = e.target.c.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 6) { roomErr = 'الكود 6 حروف وأرقام.'; return renderRoom(); } if (saveNick('#rnick')) enterRoom(c); });
function saveNick(q) { const n = cleanNick($(q)?.value ?? nick()); if (!n) { roomErr = 'نكتب اسم الأول.'; renderRoom(); return false; } S.nick = n; save(); return true; }
ACT.roomGo = d => { if (!room || room.host !== acUser.uid) return; const dur = +d.v * 6e4; rt.F.updateDoc(room.ref, { t: { ends: srvNow() + dur, dur, by: nick() } }).catch(() => toast('الجلسة ما بدأتش، نجرب تاني')); };
/* الخروج خطوة واحدة: بنشيل صفّنا بمهامه، ونسلّم الروم لحد موجود، ولو مفيش حد الروم بيتقفل */
async function leaveRoom(gone) {
  const r = room; if (!r) return; const u = acUser.uid, mine = r.host === u, rest = liveOf(r).filter(x => x.id !== u), next = rest.find(x => awake(r, x)) || rest[0];
  room = null; naming = false; r.off.forEach(f => f()); sessionStorage.removeItem('ghars_room'); openAt = 0; if (!gone && S.rtd) { S.rtd.L = []; save(); } renderRoom(); if (gone) return;
  const { F, db: b } = rt, me = F.doc(r.ref, 'm', u);
  try { const w = F.writeBatch(b); w.delete(me); if (mine && !r.pub) w.delete(openRef(r)); if (!rest.length && r.pub) w.delete(openRef(r)); if (mine) next ? w.update(r.ref, { host: next.id }) : w.delete(r.ref); await w.commit(); } catch { await F.deleteDoc(me).catch(() => { }); }
}
/* قفل الصفحة من غير خروج: طلب سريع يشيلنا، ولو كان تحديث للصفحة بنرجع لوحدنا */
let tok = '', tokAt = 0;
function freshTok() { if (Date.now() - tokAt < 6e5 || !acUser?.getIdToken) return; tokAt = Date.now(); acUser.getIdToken().then(t => tok = t).catch(() => { tokAt = 0; }); }
addEventListener('pagehide', () => { if (!room || !tok) return; const u = acUser.uid, del = p => fetch(`https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents/${p}`, { method: 'DELETE', headers: { Authorization: `Bearer ${tok}` }, keepalive: true }).catch(() => { }); if (liveOf(room).length <= 1) del(`open/${room.pub ? room.code : u}`); del(`rooms/${room.code}/m/${u}`); });
addEventListener('pageshow', e => { if (e.persisted && room) { const c = room.code; leaveRoom(true); enterRoom(c); } });
ACT.roomName = () => { if (!room || room.host !== acUser.uid) return; naming = !naming; renderRoom(); $('#rnmI')?.focus({ preventScroll: true }); };
document.addEventListener('submit', async e => { if (e.target.dataset.tg !== 'rname') return; e.preventDefault(); const t = cleanRoom($('#rnmI').value); if (!t || !room) return; naming = false; try { await rt.F.updateDoc(room.ref, { nm: t }); } catch { toast('التغيير ما تمش، نجرب تاني'); } renderRoom(); });
ACT.roomOut = () => leaveRoom();
ACT.kick = d => { if (!room || room.host !== acUser.uid) return; const { F, db: b } = rt, w = F.writeBatch(b); w.update(room.ref, { out: F.arrayUnion(d.id) }); w.delete(F.doc(room.ref, 'm', d.id)); w.commit().catch(() => toast('الإخراج ما تمش، نجرب تاني')); };
ACT.roomCopy = async () => { const u = `${HOME}?room=${room.code}`; try { if (navigator.share && innerWidth <= 800) return await navigator.share({ title: EN ? 'Mozakrty' : 'مذاكرتي', text: EN ? 'Come study with me' : 'تعالى نذاكر سوا', url: u }); await navigator.clipboard.writeText(u); toast('اللينك اتنسخ'); } catch { } };
const clocks = () => $$('#roomBox [data-ends]').forEach(e => { const l = +e.dataset.ends - srvNow(); e.textContent = l > 0 ? mmss(l) : ''; });
function roomTick() {
  clocks(); if (who() && !document.hidden && $('#openList')?.offsetParent) { watchOpen(); if (Date.now() - oDraw > 1e4) drawOpen(); } else stopOpen(); if (!room) return;
  openBeat(); freshTok(); const s = myState(), g0 = `${s.st}|${s.ends}|${s.n}|${s.td.join('|')}`;
  if (g0 !== sig || Date.now() - beat > 9e4) { sig = g0; beat = Date.now(); rt.F.setDoc(rt.F.doc(room.ref, 'm', acUser.uid), s).catch(() => { }); }
  const c = $('#rclock'); if (c) c.textContent = S.timer.ends ? mmss(left()) : '';
}
/* ===== مهامنا في الروم =====
   كل واحد بيكتب قايمته في صفّه هو بس، والباقي بيشوفها. مهام اليوم الخاصة ما بتظهرش غير لو صاحبها جابها بنفسه. */
const TD_MAX = 6, TD_LEN = 40, cleanTd = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, TD_LEN);
const todoOf = x => (Array.isArray(x.td) ? x.td : []).slice(0, TD_MAX).map(s => ({ x: String(s)[0] === '1', t: cleanTd(String(s).slice(1)) })).filter(i => i.t), doneN = x => todoOf(x).filter(i => i.x).length;
function myTodo() { const u = acUser?.uid, d = key(); if (!S.rtd || S.rtd.u !== u || S.rtd.d !== d) S.rtd = { u, d, L: [] }; return S.rtd.L; }
let tdMe = '', tdAll = '';
const tdHead = (n, L, c, me) => `<div class="tdh"><span class="mizo" style="${c}">${MIZO}</span><b ${me ? '' : 'data-raw'}>${me ? 'مهامي' : esc(n)}</b>${L.length ? `<small>${ar(L.filter(i => i.x).length)} من ${ar(L.length)}</small>` : ''}</div>${L.length ? `<div class="tdb"><i style="width:${L.filter(i => i.x).length / L.length * 100}%"></i></div>` : ''}`;
function drawTodo() {
  const a = $('#rtdMe'), b = $('#rtdAll'); if (!a || !room) return; const L = myTodo(), more = L.length < TD_MAX, mine = dayTasks().filter(t => !tDone(t) && !L.some(i => i.id === t.id));
  const h = `<section class="tdc me">${tdHead('', L, pal(acUser.uid), true)}<ul>${L.map((i, k) => `<li class="${i.x ? 'done' : ''}"><button class="chk" data-act="tdX" data-i="${k}" aria-pressed="${!!i.x}" aria-label="تم: ${esc(i.t)}">${CHK}</button><span data-raw dir="auto">${esc(i.t)}</span><button class="quiet" data-act="tdDel" data-i="${k}" aria-label="مسح">×</button></li>`).join('')}</ul>${more ? `<form class="row" data-tg="todo"><input id="rtdI" maxlength="${TD_LEN}" placeholder="هنخلص إيه في الجلسة دي؟" aria-label="مهمة في الروم" autocomplete="off"><button>إضافة</button></form>${mine.length ? '<button class="quiet" data-act="tdPull">هات من مهام النهارده</button>' : ''}` : '<p class="hint">6 مهام كفاية للجلسة. نخلصهم الأول!</p>'}<p class="hint">${room.pub ? 'كل اللي يدخل الروم هيشوف القايمة دي، فبلاش حاجة خاصة.' : 'اللي في الروم بس بيشوفوا القايمة دي.'}</p></section>`;
  if (h !== tdMe || !a.firstChild) { const i = $('#rtdI'), v = i?.value; tdMe = h; a.innerHTML = h; if (v && $('#rtdI')) $('#rtdI').value = v; }
  const o = liveOf(room).filter(x => x.id !== acUser.uid).map(x => { const T = todoOf(x); return `<section class="tdc">${tdHead(cleanNick(x.n), T, pal(x.id))}${T.length ? `<ul>${T.map(i => `<li class="${i.x ? 'done' : ''}"><span class="chk" role="img" aria-label="${i.x ? 'خلصت' : 'لسه'}">${CHK}</span><span data-raw dir="auto">${esc(i.t)}</span></li>`).join('')}</ul>` : '<p class="hint">لسه مفيش مهام هنا.</p>'}</section>`; }).join('');
  if (o !== tdAll || (o && !b.firstChild)) { tdAll = o; b.innerHTML = o; }
}
const tdSave = () => { save(); drawTodo(); roomTick(); };
document.addEventListener('submit', e => { if (e.target.dataset.tg !== 'todo') return; e.preventDefault(); const L = myTodo(), i = $('#rtdI'), t = cleanTd(i.value); if (!t || L.length >= TD_MAX) return; L.push({ t, x: 0 }); i.value = ''; tdSave(); $('#rtdI')?.focus({ preventScroll: true }); });
ACT.tdX = d => { const L = myTodo(), i = L[+d.i]; if (!i) return; i.x = i.x ? 0 : 1; const t = i.id && find('tasks', i.id); if (t && tDone(t) !== !!i.x) ACT.task({ id: i.id }); tdSave(); $(`[data-act=tdX][data-i="${d.i}"]`)?.focus({ preventScroll: true }); if (i.x && L.every(q => q.x)) { petals(40); say('قايمة الروم خلصت كلها. برافو!', 'happy'); } };
ACT.tdDel = d => { myTodo().splice(+d.i, 1); tdSave(); };
ACT.tdPull = () => { const L = myTodo(); for (const t of dayTasks()) if (L.length < TD_MAX && !tDone(t) && !L.some(i => i.id === t.id) && cleanTd(t.t)) L.push({ t: cleanTd(t.t), x: 0, id: t.id }); tdSave(); };
let rHtml = '';
function renderRoom(busy) {
  const b = $('#roomBox'); if (!b) return; let h; const err = roomErr ? `<p class="ace">${roomErr}</p>` : '';
  if (!who()) h = needIn('الروم بيجمعك مع صحابك وقت المذاكرة، فبنحتاج حساب عشان نعرف مين دخل.');
  else if (busy) h = `<p class="hint">${busy}</p>`;
  else if (!room) h = `${err}<label class="fl">الاسم اللي هيظهر في الروم<input id="rnick" maxlength="${NICK}" value="${esc(nick())}"></label><div class="opt"><div class="split"><h3>كل الرومات دلوقتي</h3><button class="quiet" data-act="openRe">تحديث</button></div><div id="openList"></div></div><div class="two"><div class="opt"><h3>روم جديد</h3><input id="rnew" class="rnew" maxlength="${RNAME}" placeholder="اسم الروم، زي: مذاكرة أحياء" aria-label="اسم الروم"><p class="hint">هيظهر فورًا باسمه واسمك لكل اللي عندهم حساب، ويقدروا يدخلوا. ولو حبينا نقفله بالكود، الزرار جوه الروم.</p><button data-act="roomNew">فتح روم</button></div><form class="opt" data-tg="join"><h3>معايا كود</h3><input name="c" maxlength="8" placeholder="ABC234" autocomplete="off" dir="ltr" aria-label="كود الروم" value="${esc(pendingRoom)}"><button>دخول</button></form></div><p class="hint">من غير مايك ولا شات. بنشوف بس مين بيذاكر دلوقتي.</p>`;
  else {
    const live = liveOf(room), boss = room.host === acUser.uid, run = S.timer.ends && S.timer.mode === 'focus';
    h = `<div class="rt"><div><h3 data-raw>${esc(roomTitle(room.nm, hostOf(room)))}</h3><small><span>صاحب الروم:</span> <span data-raw>${esc(hostOf(room))}</span></small></div>${boss ? `<button class="quiet" data-act="roomName">${naming ? 'رجوع' : 'تغيير الاسم'}</button>` : ''}<button class="alt" data-act="roomOut">خروج</button></div>
    ${boss && naming ? `<form class="row" data-tg="rname"><input id="rnmI" maxlength="${RNAME}" value="${esc(roomTitle(room.nm, hostOf(room)))}" aria-label="اسم الروم"><button>حفظ</button></form>` : ''}
    <div class="rh"><div><small>كود الروم</small><b class="code" dir="ltr">${room.code}</b></div><button class="alt" data-act="roomCopy">نسخ لينك الدعوة</button></div>
    ${room.pub || room.host === acUser.uid ? `<div class="split pubn"><small class="hint">${room.pub ? 'الروم مفتوح، وأي حد مسجل يقدر يدخل.' : 'الروم ظاهر في القايمة بقفل، والدخول بالكود بس.'}</small>${room.host === acUser.uid ? `<button class="quiet" data-act="roomPub">${room.pub ? 'خليه بالكود بس' : 'افتحه للكل'}</button>` : ''}</div>` : ''}
    <div class="table">${live.map(x => `<div class="seat ${x.st}"><div class="mizo" data-m="${x.st === 'focus' ? 'study' : x.st === 'break' ? 'tea' : 'idle'}" style="${pal(x.id)}">${MIZO}</div><b data-raw>${x.id === room.host ? '👑 ' : ''}${esc(cleanNick(x.n))}</b><small>${x.st === 'focus' ? 'بيذاكر' : x.st === 'break' ? 'في راحة' : 'مستني'}</small>${x.st !== 'idle' ? `<i data-ends="${+x.ends || 0}"></i>` : ''}${room.host === acUser.uid && x.id !== acUser.uid ? `<button class="quiet" data-act="kick" data-id="${esc(x.id)}">إخراج</button>` : ''}</div>`).join('')}</div>
    ${run ? '<div class="rclock"><b id="rclock"></b><small>الجلسة شغالة، نركز سوا</small></div>' : !boss ? '<p class="hint hostw">صاحب الروم هو اللي بيبدأ الجلسة للكل.</p>' : `<div class="go3"><span>نبدأ جلسة للكل:</span>${[25, 45, 60].map(m => `<button data-act="roomGo" data-v="${m}">${ar(m)} دقيقة</button>`).join('')}</div>`}
    <div class="rtd"><div id="rtdMe"></div><div id="rtdAll"></div></div>
    <div class="opt"><h3>رومات تانية دلوقتي</h3><div id="openList"></div></div>`;
  }
  /* دخول حد ما يمسحش اللي بنكتبه */
  if (h !== rHtml || busy) { const keep = ['rtdI', 'rnmI', 'rnew'].map(k => [k, $('#' + k)]).filter(q => q[1]).map(([k, i]) => [k, i.value, document.activeElement === i]); rHtml = h; b.innerHTML = h; drawTodo(); for (const [k, v, on] of keep) { const j = $('#' + k); if (j && v) j.value = v; if (j && on) j.focus({ preventScroll: true }); } } else drawTodo(); drawOpen(); roomTick();
}
let pendingRoom = (new URLSearchParams(location.search).get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

/* ===== الترتيب ===== */
S.board = S.board || { on: false };
let bTab = 'd', bCache = {}, bT, bErr = '';
const sat = k => { const d = new Date(k + 'T12:00').getDay(); return addDays(k, -((d + 1) % 7)); };
const pid = (t, k = key()) => t === 'd' ? 'd-' + k : t === 'w' ? 'w-' + sat(k) : 'm-' + k.slice(0, 7);
function sumFor(t, k = key()) { const p = pid(t, k); let s = 0; for (const [, [d, n]] of Object.entries(S.ev)) if (pid(t, d) === p) s += n; return s; }
const bRef = (p, u) => fb.F.doc(fb.db, 'boards', p, 'u', u);
async function pushBoard() {
  if (!who() || !S.board.on || !fb) return; const n = nick(), u = acUser.uid;
  try { for (const t of ['d', 'w', 'm']) { const pts = Math.min(200000, sumFor(t)), k = pid(t) + pts + n; if (!pts || pushBoard[t] === k) continue; await fb.F.setDoc(bRef(pid(t), u), { n, pts, at: Date.now() }); pushBoard[t] = k; bCache = {}; } if (!$('#boardBox')?.closest('.sec').hidden) renderBoard(); } catch { }
}
window.boardDirty = () => { if (!S.board.on) return; clearTimeout(bT); bT = setTimeout(pushBoard, 6000); };
/* مسح الاسم من كل الفترات اللي اتسجل فيها */
window.wipeBoard = async () => { if (!who()) return; const P = new Set(); for (const [, [d]] of Object.entries(S.ev)) for (const t of ['d', 'w', 'm']) P.add(pid(t, d)); for (const t of ['d', 'w', 'm']) P.add(pid(t)); await Promise.all([...P].slice(-120).map(p => fb.F.deleteDoc(bRef(p, acUser.uid)).catch(() => { }))); bCache = {}; pushBoard.d = pushBoard.w = pushBoard.m = ''; };
async function renderBoard() {
  const b = $('#boardBox'); if (!b) return;
  if (!who()) { b.innerHTML = needIn('سجّل الدخول عشان تشوف الترتيب وتشارك فيه.'); return; }
  const T = [['d', 'النهارده'], ['w', 'الأسبوع'], ['m', 'الشهر']], t = bTab, p = pid(t), head = `<div class="seg">${T.map(([k, n]) => `<button data-act="bt" data-v="${k}" aria-pressed="${k === t}">${n}</button>`).join('')}</div>`;
  const join = S.board.on ? `<div class="split"><small class="hint">بنظهر باسم <b data-raw>${esc(nick())}</b></small><button class="quiet" data-act="bOff">خروج من الترتيب</button></div>` : `<div class="opt"><h3>ندخل المنافسة؟</h3><p class="hint">هيظهر الاسم اللي نكتبه ومجموع النقاط بس، من غير تفاصيل عن العبادة أو المذاكرة. والخروج في أي وقت.</p><div class="row"><input id="bnick" maxlength="${NICK}" value="${esc(nick())}" aria-label="الاسم في الترتيب"><button data-act="bOn">دخول</button></div></div>`;
  const list = R => R.length ? `<ol class="bl">${R.map((x, i) => `<li class="${x.id === acUser.uid ? 'me' : ''}" style="--w:${x.pts / R[0].pts * 100}%"><span class="rk">${i < 3 ? ['🥇', '🥈', '🥉'][i] : ar(i + 1)}</span><span class="mizo" style="${pal(x.id)}">${MIZO}</span><b data-raw>${esc(cleanNick(x.n))}</b><em>${ar(x.pts)}</em></li>`).join('')}</ol>` : '<p class="hint">لسه محدش في الترتيب ده. أول واحد ياخد المركز الأول!</p>';
  const c = bCache[p]; b.innerHTML = head + (c ? list(c.R) : '<p class="hint">بنجيب الترتيب…</p>') + join; if (c && Date.now() - c.at < 6e4) return;
  try {
    if (!fb) await loadSdk(); const F = fb.F, s = await F.getDocs(F.query(F.collection(fb.db, 'boards', p, 'u'), F.orderBy('pts', 'desc'), F.limit(30)));
    bCache[p] = { at: Date.now(), R: s.docs.map(x => ({ id: x.id, ...x.data() })) }; if (bTab === t) b.innerHTML = head + list(bCache[p].R) + join;
  } catch { if (bTab === t && !c) b.innerHTML = head + '<p class="ace">الترتيب مش متاح دلوقتي.</p>' + join; }
}
ACT.bt = d => { bTab = d.v; renderBoard(); };
ACT.bOn = async () => { const n = cleanNick($('#bnick').value); if (!n) return; S.nick = n; S.board = { on: true }; save(); bCache = {}; await pushBoard(); renderBoard(); say(`دخلنا المنافسة${nm()}! كل نقطة بتفرق.`, 'happy'); };
ACT.bOff = async () => { S.board = { on: false }; save(); await window.wipeBoard(); renderBoard(); toast('خرجنا من الترتيب والاسم اتمسح'); };

/* ===== الرسومات والقسم ===== */
ART.room = () => svg(`<path d="M20 118H180" stroke="#c99a5b" stroke-width="13" stroke-linecap="round"/><path d="M40 124V152M160 124V152" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/>${[[62, '#d8405f', 0], [138, '#5c86d6', -.5]].map(([x, c, d]) => `<g transform="translate(${x} 78)"><g class="a-bob" style="animation-delay:${d}s"><path d="M0 -34V-46" stroke="#8fb3aa" stroke-width="4" stroke-linecap="round"/><path d="M0 -44C-3 -54 -13 -58 -22 -55C-19 -46 -10 -41 0 -44Z" fill="#2f8f72"/><path d="M0 -45C1 -56 12 -62 24 -59C22 -48 11 -41 0 -45Z" fill="#5cc49a"/><rect x="-20" y="22" width="40" height="22" rx="10" fill="#f4faf8"/><rect x="-46" y="-13" width="12" height="25" rx="6" fill="${c}"/><rect x="34" y="-13" width="12" height="25" rx="6" fill="${c}"/><rect x="-40" y="-34" width="80" height="62" rx="27" fill="#f4faf8"/><rect x="-31" y="-25" width="62" height="44" rx="19" fill="#16302d"/><rect x="-18" y="-13" width="9" height="15" rx="4.500" fill="#7df0c4"/><rect x="9" y="-13" width="9" height="15" rx="4.500" fill="#7df0c4"/><path d="M-6 7Q0 13 6 7" fill="none" stroke="#7df0c4" stroke-width="3" stroke-linecap="round"/></g></g>`).join('')}<path d="M44 112q18 -9 36 0q-18 -3 -36 0ZM120 112q18 -9 36 0q-18 -3 -36 0Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>`);
ART.board = () => svg(`<path d="M24 146V104H74V146ZM126 146V116H176V146Z" fill="#9db5d6"/><path d="M75 146V80H125V146Z" fill="#ffc861"/><g font-family="Readex Pro" font-weight="600" text-anchor="middle" fill="#1d1a2b"><text x="100" y="124" font-size="30">1</text><text x="49" y="134" font-size="22">2</text><text x="151" y="140" font-size="20">3</text></g><g class="a-bob"><path d="M80 20H120V38Q120 58 100 60Q80 58 80 38Z" fill="#ffd98a"/><path d="M80 26H66Q66 46 84 48M120 26H134Q134 46 116 48" fill="none" stroke="#ffd98a" stroke-width="6" stroke-linecap="round"/><path d="M96 58h8v10h-8ZM86 68h28v8H86Z" fill="#e0a83c"/></g>${[[36, 60], [166, 70], [30, 24], [172, 26]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="glow" style="animation-delay:-${i * .6}s" d="M0 -10Q1.500 -1.500 10 0Q1.500 1.500 0 10Q-1.500 1.500 -10 0Q-1.500 -1.500 0 -10Z" fill="#ff8fa6"/></g>`).join('')}`);
SECS.together = {
  room: ['روم المذاكرة', '#7a3f6d', () => room ? room.M.length : 0, () => room ? `${many(room.M.length, 'واحد', 'اتنين', 'أشخاص')} في الروم` : 'نذاكر مع بعض من غير كلام', () => 'وجود حد جنبنا بيخلينا نكمل. ندخل روم مفتوح، أو نفتح واحد ونبدأ.'],
  board: ['الترتيب', '#8a5a12', () => 0, () => `نقاطنا النهارده: ${ar(sumFor('d'))}`, () => 'المنافسة الحلوة إننا نسبق نفسنا امبارح.']
};
CUR.together = 'room';
