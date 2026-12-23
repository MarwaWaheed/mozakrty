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
async function showStats() {
  if (!acUser || acUser.uid !== OWNER) return;
  const d = $('#stDlg'), days = [...Array(7)].map((_, i) => vDay(6 - i)), head = '<button class="quiet mx" data-act="stClose">إغلاق</button><h2>زوار مذاكرتي</h2>';
  d.innerHTML = head + '<p class="hint">بنجيب الأرقام…</p>'; if (!d.open) d.showModal();
  try {
    const n = {};
    await Promise.all(['total', ...days.map(x => x.id)].map(async id => { const x = await fb.F.getDoc(fb.F.doc(fb.db, 'stats', id)); if (x.exists()) n[id] = x.data().n; }));
    const week = days.map(x => n[x.id] || 0), mx = Math.max(1, ...week);
    d.innerHTML = head + `<div class="stn"><div><b>${ar(n.total || 0)}</b><span>زائر من أول العداد</span></div><div><b>${ar(week[6])}</b><span>زائر النهارده</span></div></div><div class="week" role="img" aria-label="زوار آخر ٧ أيام: ${week.join('، ')}">${days.map((x, i) => `<div>${week[i] ? ar(week[i]) : ''}<i style="height:${week[i] / mx * 80}px"></i>${DAYS[x.w].replace('ال', '')}</div>`).join('')}</div><p class="hint">الرقم تقريبي: نفس الشخص من موبايل وكمبيوتر بيتحسب اتنين.</p><button class="alt" data-act="stNew">تحديث</button>`;
  } catch { d.innerHTML = head + '<p class="ace">الأرقام مش متاحة دلوقتي.</p><button class="alt" data-act="stNew">محاولة تاني</button>'; }
}
ACT.stClose = () => $('#stDlg').close(); ACT.stNew = showStats;
setTimeout(() => countVisit().catch(() => { }), 4000);
ACT.stats = () => { $('#acDlg').close(); showStats(); };
if (new URLSearchParams(location.search).has('stats')) { window.onAcct = () => { window.onAcct = null; showStats(); }; if (!meta) ACT.account(); }
