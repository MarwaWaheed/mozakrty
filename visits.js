'use strict';
/* ---------- عداد زوار مجهول ----------
   بيبعت "+1" بس، من غير أي معلومة عن الزائر. المتصفح الواحد بيتحسب مرة في الإجمالي ومرة في اليوم.
   الأرقام بتظهر لصاحبة الموقع بس، من نافذة الحساب أو من /?stats */
const VBASE = `projects/${FB.projectId}/databases/(default)/documents`, VAPI = 'https://firestore.googleapis.com/v1/';
/* اليوم بتوقيت مصر الشتوي (UTC+2)، ونفس الحساب موجود في firestore.rules */
const vDay = (back = 0) => { const d = new Date(Date.now() + 72e5 - back * 864e5); return { id: `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`, w: d.getUTCDay() }; };
async function countVisit() {
  if (!/(^|\.)(mozakrty-mizoo\.web\.app|marwawaheed\.github\.io)$/.test(location.hostname) || navigator.webdriver) return;
  let v = {}; try { v = JSON.parse(localStorage.getItem('ghars_v')) || {}; } catch { }
  const today = vDay().id, ids = [...(v.seen ? [] : ['total']), ...(v.day === today ? [] : [today])]; if (!ids.length) return;
  const r = await fetch(`${VAPI}${VBASE}:commit?key=${FB.apiKey}`, { method: 'POST', body: JSON.stringify({ writes: ids.map(id => ({ update: { name: `${VBASE}/stats/${id}`, fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: 'n', increment: { integerValue: '1' } }] })) }) });
  if (r.ok) localStorage.setItem('ghars_v', JSON.stringify({ seen: 1, day: today }));
}
/* المسجلين: كل حساب له صف واحد، فبيتعد مرة مهما دخل من أجهزة.
   الاسم والإيميل بيتسجلوا بس بعد ما صاحب الحساب يشوف التنبيه: وقت التسجيل، أو بزرار "موافق" لو مسجل من قبل. وصاحبة الموقع بس بتشوفهم. */
let agreed = false, memBusy = false, asked = false;
const memOk = u => { if (agreed) localStorage.setItem('ghars_ok', u); return u === OWNER || localStorage.getItem('ghars_ok') === u; };
window.countMember = async () => {
  const u = acUser?.uid; if (!u || !fb || memBusy) return; const ok = memOk(u), n = cleanNick(S.name), k = cleanNick(S.nick), mark = [u, ...(ok ? [n, k, vDay().id] : [])].join('|');
  if (!ok && !asked && !asking) { asked = true; setTimeout(() => say('صاحبة الموقع حابة تعرف مين معانا. نوريها اسمك وإيميلك؟', 'wave', ['موافق', 'memOk']), 9000); }
  if (localStorage.getItem('ghars_m') === mark) return; memBusy = true;
  try {
    const F = fb.F, ref = F.doc(fb.db, 'members', u), now = F.serverTimestamp(), old = (await F.getDoc(ref)).exists();
    if (!old || ok) await F.setDoc(ref, { ...(old ? {} : { at: now }), ...(ok ? { n, k, e: acUser.email || '', l: now } : {}) }, { merge: true });
    localStorage.setItem('ghars_m', mark);
  } finally { memBusy = false; }
};
ACT.memOk = () => { if (!acUser) return; localStorage.setItem('ghars_ok', acUser.uid); $$('#mizoH .bub,#mizoF .bub').forEach(b => b.hidden = true); window.countMember().catch(() => { }); };
setInterval(() => window.countMember().catch(() => { }), 60000);
async function showMembers() {
  if (!acUser || acUser.uid !== OWNER) return; const d = $('#stDlg'), head = '<button class="quiet mx" data-act="stClose">إغلاق</button><h2>المسجلين</h2>', back = '<button class="alt" data-act="stNew">رجوع للأرقام</button>';
  d.innerHTML = head + '<p class="hint">بنجيب الأسماء…</p>';
  try {
    const F = fb.F, s = await F.getDocs(F.query(F.collection(fb.db, 'members'), F.orderBy('at', 'desc'), F.limit(200))), day = t => t?.toMillis ? new Date(t.toMillis()).toLocaleDateString('en-GB') : '';
    const R = s.docs.map(x => x.data()), hid = R.filter(x => !x.e).length;
    d.innerHTML = head + `<ul class="mem">${R.filter(x => x.e).map(x => `<li><b data-raw dir="auto">${esc(cleanNick(x.n) || cleanNick(x.k) || '—')}</b>${x.k && x.k !== x.n ? `<small><span>في الروم والترتيب:</span> <span data-raw>${esc(cleanNick(x.k))}</span></small>` : ''}<small data-raw dir="ltr">${esc(String(x.e).slice(0, 120))}</small><small><span>آخر دخول:</span> <span data-raw dir="ltr">${day(x.l)}</span></small></li>`).join('')}</ul>${hid ? `<p class="hint">${ar(hid)} لسه ما وافقوش على إظهار الاسم والإيميل.</p>` : ''}<p class="hint">القايمة دي ليكي إنتِ بس، فبلاش تتصور أو تتنشر.</p>${back}`;
  } catch { d.innerHTML = head + `<p class="ace">الأسماء مش متاحة دلوقتي.</p>${back}`; }
}
ACT.members = showMembers;
async function showStats() {
  if (!acUser || acUser.uid !== OWNER) return;
  const d = $('#stDlg'), days = [...Array(7)].map((_, i) => vDay(6 - i)), head = '<button class="quiet mx" data-act="stClose">إغلاق</button><h2>زوار مذاكرتي</h2>';
  d.innerHTML = head + '<p class="hint">بنجيب الأرقام…</p>'; if (!d.open) d.showModal();
  try {
    const n = {}, acc = fb.F.getCount(fb.F.collection(fb.db, 'members')).then(s => ar(s.data().count), () => '؟');
    await Promise.all(['total', ...days.map(x => x.id)].map(async id => { const x = await fb.F.getDoc(fb.F.doc(fb.db, 'stats', id)); if (x.exists()) n[id] = x.data().n; }));
    const week = days.map(x => n[x.id] || 0), mx = Math.max(1, ...week);
    d.innerHTML = head + `<div class="stn"><div><b>${ar(n.total || 0)}</b><span>زائر من أول العداد</span></div><div><b>${ar(week[6])}</b><span>زائر النهارده</span></div><div><b>${await acc}</b><span>حساب مسجل</span></div></div><div class="week" role="img" aria-label="زوار آخر 7 أيام: ${week.join('، ')}">${days.map((x, i) => `<div>${week[i] ? ar(week[i]) : ''}<i style="height:${week[i] / mx * 80}px"></i>${DAYS[x.w].replace('ال', '')}</div>`).join('')}</div><p class="hint">الرقم تقريبي: نفس الشخص من موبايل وكمبيوتر بيتحسب اتنين.</p><p class="hint">الحسابات رقمها دقيق: كل حساب بيتعد مرة واحدة، من أول مرة يفتح الموقع بعد إضافة العداد.</p><button data-act="members">مين المسجلين؟</button> <button class="alt" data-act="stNew">تحديث</button>`;
  } catch { d.innerHTML = head + '<p class="ace">الأرقام مش متاحة دلوقتي.</p><button class="alt" data-act="stNew">محاولة تاني</button>'; }
}
ACT.stClose = () => $('#stDlg').close(); ACT.stNew = showStats;
setTimeout(() => countVisit().catch(() => { }), 4000);
ACT.stats = () => { $('#acDlg').close(); showStats(); };
if (new URLSearchParams(location.search).has('stats')) { window.onAcct = () => { window.onAcct = null; showStats(); }; if (!meta) ACT.account(); }
