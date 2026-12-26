'use strict';
S.qy = S.qy || {}; S.hadj = S.hadj || 0;
/* ---------- التاريخ الهجري والميلادي ---------- */
const HM = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const GM = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const hFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
/* حسب تقويم أم القرى، مع فرق يوم يظبطه المستخدم حسب رؤية بلده */
function hij(k) { const o = {}; for (const p of hFmt.formatToParts(new Date(addDays(k, S.hadj) + 'T12:00'))) o[p.type] = parseInt(p.value, 10); return { d: o.day, m: o.month, y: o.year }; }
const gDate = k => { const d = new Date(k + 'T12:00'); if (!EN) return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`; return `${ar(d.getDate())} ${GM[d.getMonth()]} ${ar(d.getFullYear())}`; };
const hDate = k => { const h = hij(k); return `${ar(h.d)} ${HM[h.m - 1]} ${ar(h.y)}`; };
function renderDates() { const k = key(); $$('.dates').forEach(e => { e.innerHTML = `<span>${DAYS[new Date(k + 'T12:00').getDay()]}</span> <span>${gDate(k)}</span> <span>${hDate(k)}</span>`; }); }

/* ---------- وقت البركة والصلاة في أول وقتها ---------- */
const mins5 = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
const FIRST = 30, BONUS = 5, BARAKA = 10;
const onTime = p => { if (!S.prayers) return false; const d = mins5(now5()) - mins5(S.prayers.t[p]); return d >= 0 && d <= FIRST; };
const inBaraka = (m = mins5(now5())) => !!S.prayers && m >= mins5(S.prayers.t.Fajr) && m < mins5(S.prayers.t.Dhuhr);
/* نقطة لكل دقيقة، و10 للدقايق اللي بين الفجر والضهر */
function focusPts(ends, dur) {
  const n = Math.round(dur / 6e4); let p = 0;
  for (let i = 0; i < n; i++) { const d = new Date(ends - (i + .5) * 6e4); p += inBaraka(d.getHours() * 60 + d.getMinutes()) ? BARAKA : 1; }
  return p;
}

/* ---------- الصيام والأيام البيض ---------- */
let hOff = 0;
const isWhite = h => h.d >= 13 && h.d <= 15 && !(h.m === 12 && h.d === 13);
/* العيدين وأيام التشريق لا تُصام */
const noFast = h => (h.m === 10 && h.d === 1) || (h.m === 12 && h.d >= 10 && h.d <= 13);
function hMonth(off) {
  let k = key(), h = hij(k); k = addDays(k, 1 - h.d);
  for (let i = 0; i < Math.abs(off); i++) { k = off > 0 ? addDays(k, 31) : addDays(k, -1); k = addDays(k, 1 - hij(k).d); }
  const L = []; h = hij(k); for (let x = k; hij(x).m === h.m; x = addDays(x, 1)) L.push(x); return { L, m: h.m, y: h.y };
}
const fasted = k => !!S.ev['fast:' + k];
function whiteNow() { const M = hMonth(0), W = M.L.filter(k => isWhite(hij(k))); return { W, n: W.filter(fasted).length }; }
function renderFast() {
  const M = hMonth(hOff), k = key(), W = M.L.filter(x => isWhite(hij(x))), pad = (new Date(M.L[0] + 'T12:00').getDay() + 1) % 7;
  $('#fast').innerHTML = `<div class="calh"><button class="alt" data-act="hm" data-v="-1" aria-label="الشهر اللي فات">‹</button><div><h2>${HM[M.m - 1]} ${ar(M.y)}</h2><small>${gDate(M.L[0])} – ${gDate(M.L.at(-1))}</small></div><button class="alt" data-act="hm" data-v="1" aria-label="الشهر الجاي">›</button></div>
  <div class="cal">${['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map(d => `<b>${d}</b>`).join('')}${'<span></span>'.repeat(pad)}${M.L.map(x => { const h = hij(x), no = noFast(h), wd = new Date(x + 'T12:00').getDay(), ok = fasted(x); return `<button data-act="fast" data-v="${x}" class="${isWhite(h) ? 'white' : ''} ${wd === 1 || wd === 4 ? 'mt' : ''} ${x === k ? 'now' : ''} ${ok ? 'ok' : ''}" ${no || (x > k && !ok) ? 'disabled' : ''} aria-pressed="${ok}" aria-label="صيام ${hDate(x)}"><strong>${ar(h.d)}</strong><small>${ar(+x.slice(8))}</small></button>`; }).join('')}</div>
  <div class="key"><span class="k1">الأيام البيض</span><span class="k2">الاثنين والخميس</span><span class="k3">صمناه</span></div>
  <p class="fact2">صمنا ${ar(W.filter(fasted).length)} من ${ar(W.length)} من الأيام البيض الشهر ده.</p>
  <p class="hint">الأيام البيض هي 13 و14 و15 من كل شهر هجري. اليوم اللي نصومه نعلّم عليه بضغطة، وبـ20 نقطة. العيدين وأيام التشريق مقفولين لأنهم لا يُصاموا.</p>
  <div class="split"><small class="hint">لو التاريخ الهجري مختلف في بلدك بيوم:</small><div class="stepb"><button class="alt" data-act="hadj" data-v="-1">−</button><b>${S.hadj > 0 ? '+' : ''}${ar(S.hadj)}</b><button class="alt" data-act="hadj" data-v="1">+</button></div></div>`;
}
ACT.hm = d => { hOff = Math.max(-12, Math.min(12, hOff + +d.v)); renderFast(); };
ACT.hadj = d => { S.hadj = Math.max(-2, Math.min(2, S.hadj + +d.v)); save(); renderFast(); renderDates(); renderTiles(); };
ACT.fast = d => {
  const id = 'fast:' + d.v; if (S.ev[id]) unaward(id); else {
    award(id, 20, d.v); const { W, n } = whiteNow(), done = W.includes(d.v) && n === W.length; if (done) petals(90);
    say(done ? `الأيام البيض كملت الشهر ده! تقبل الله${nm()}.` : 'تقبل الله الصيام. +20 نقطة', 'happy');
  }
  renderFast(); renderTiles();
};

/* ---------- قيام الليل ---------- */
/* الليلة بتبدأ من العشا؛ قبلها العلامة بتبقى على ليلة امبارح */
const night = () => now5() < (S.prayers ? S.prayers.t.Isha : '18:30') ? addDays(key(), -1) : key();
const late = () => { const h = new Date().getHours(); return h >= 6 && night() !== key(); };
const qyDid = k => !!S.qy[k];
function qyStreak() { let k = night(), n = 0; if (!qyDid(k)) k = addDays(k, -1); while (qyDid(k)) { n++; k = addDays(k, -1); } return n; }
function qyBest() { let b = 0, c = 0, p = ''; for (const k of Object.keys(S.qy).filter(qyDid).sort()) { c = p && addDays(p, 1) === k ? c + 1 : 1; b = Math.max(b, c); p = k; } return b; }
function lastThird() { if (!S.prayers) return ''; const f = mins5(S.prayers.t.Fajr) + 1440, m = mins5(S.prayers.t.Maghrib), x = Math.round(f - (f - m) / 3) % 1440; return `${String(x / 60 | 0).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; }
/* q: موضع آية من المصحف نفسه. t: نص، s: مصدره */
const QY = [
  { h: 'وقت قريب من ربنا', t: 'ينزل ربنا تبارك وتعالى كل ليلة إلى السماء الدنيا حين يبقى ثلث الليل الآخر، يقول: من يدعوني فأستجيب له، من يسألني فأعطيه، من يستغفرني فأغفر له', s: 'حديث متفق عليه', e: 'Our Lord descends every night to the lowest heaven when the last third of the night remains, saying: Who calls upon Me, that I may answer? Who asks of Me, that I may give? Who seeks My forgiveness, that I may forgive?' },
  { h: 'ناس ربنا مدحهم', q: [32, 16, 17] },
  { h: 'أفضل صلاة بعد الفرض', t: 'أفضل الصلاة بعد الفريضة صلاة الليل', s: 'رواه مسلم', e: 'The best prayer after the obligatory prayers is the night prayer.' },
  { h: 'من صفات المتقين', q: [51, 17, 18] },
  { h: 'القليل الدايم', t: 'أحب الأعمال إلى الله أدومها وإن قل', s: 'حديث متفق عليه', e: 'The deeds most loved by Allah are the most constant, even if they are few.' },
  { h: 'وعد جميل', q: [17, 79, 79] },
  { h: 'نصليها إزاي؟', t: 'صلاة الليل مثنى مثنى، فإذا خشي أحدكم الصبح صلى ركعة واحدة توتر له ما قد صلى', s: 'حديث متفق عليه', e: "The night prayer is two by two. If one of you fears that dawn is near, let him pray one rak'ah to make what he has prayed odd." }
];
const QTIPS = ['ركعتين خفاف كفاية للبداية. المهم نرجع بكرة.', 'أي وقت بعد العشا لحد الفجر ينفع، وآخر الليل أفضل.', 'نوم بدري شوية ومنبه قبل الفجر بربع ساعة.', 'لو خايفين ما نصحاش، نصلي قبل النوم.'];
let qi = 0, rak = 2;
async function qyCard() {
  const x = QY[qi], my = qi, el = $('#qycard'); if (!el) return; const en = t => EN && t ? `<em dir="ltr">${esc(t)}</em>` : ''; let body = x.t ? `<p>${esc(x.t)}</p>${en(x.e)}<small>${x.s}</small>` : '<p>…</p>';
  const put = b => { el.innerHTML = `<h3>${x.h}</h3><div class="qt" dir="rtl">${b}</div><div class="dots">${QY.map((_, i) => `<i class="${i === qi ? 'on' : ''}"></i>`).join('')}</div>`; };
  put(body); if (!x.q) return;
  try { const [s, a, b] = x.q, [q, L] = await Promise.all([loadSurah(s), loadList()]); if (qi === my) put(`<p>${q.a.slice(a - 1, b).map(y => `${esc(y.t)} <span class="no">${ar(y.i)}</span>`).join(' ')}</p>${en(q.a.slice(a - 1, b).map(y => y.f).join(' '))}<small>${esc(L[s - 1].name)}</small>`); } catch { if (qi === my) { qi = (qi + 1) % QY.length; qyCard(); } }
}
function renderQiyam() {
  const N = night(), did = qyDid(N), st = qyStreak(), lt = lastThird(); if (did) rak = S.qy[N];
  $('#qiyam').innerHTML = `<div class="qtop"><div class="flame ${st ? 'on' : ''}"><svg viewBox="0 0 60 76" aria-hidden="true"><path class="f1" d="M30 2C34 20 56 30 54 50A24 24 0 0 1 6 50C6 38 14 32 16 20C22 26 24 30 25 34C31 26 32 14 30 2Z"/><path class="f2" d="M30 34C33 44 43 47 42 57A12 12 0 0 1 18 57C18 48 27 44 30 34Z"/></svg><b>${ar(st)}</b></div><div><h2>${st ? `${many(st, 'ليلة', 'ليلتين', 'ليالي')} ورا بعض` : 'أول ليلة تبدأ السلسلة'}</h2><p class="hint">أطول سلسلة: ${ar(qyBest())}</p><div class="nights">${[6, 5, 4, 3, 2, 1, 0].map(i => { const k = addDays(N, -i); return `<span class="${qyDid(k) ? 'on' : ''} ${i ? '' : 'tn1'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z"/></svg><small>${DAYS[new Date(k + 'T12:00').getDay()]}</small></span>`; }).join('')}</div></div></div>
  <div class="qdo"><div><b>${did ? 'تقبل الله قيامك' : late() ? 'قيام ليلة امبارح' : 'قيام الليلة'}</b><small>${lt ? `الثلث الأخير بيبدأ ${t12(lt)}` : ''}</small></div><div class="stepb"><button class="alt" data-act="rak" data-v="-2" aria-label="أقل" ${did ? 'disabled' : ''}>−</button><b>${many(rak, 'ركعة', 'ركعتين', 'ركعات')}</b><button class="alt" data-act="rak" data-v="2" aria-label="أكتر" ${did ? 'disabled' : ''}>+</button></div><button class="${did ? 'alt' : ''}" data-act="qyDo">${did ? 'إلغاء العلامة' : 'صليت، +20'}</button></div>
  <button class="qycard" id="qycard" data-act="qyNext" aria-live="polite"></button>
  <h2>نبدأ إزاي؟</h2><ul class="tipl">${QTIPS.map(t => `<li>${t}</li>`).join('')}</ul>`;
  qyCard();
}
ACT.qyNext = () => { qi = (qi + 1) % QY.length; qyCard(); };
ACT.rak = d => { rak = Math.max(2, Math.min(20, rak + +d.v)); renderQiyam(); };
ACT.qyDo = () => {
  const N = night(), id = 'qy:' + N; if (S.qy[N]) { delete S.qy[N]; unaward(id); } else {
    S.qy[N] = rak; award(id, 20); save(); const s = qyStreak(), big = [3, 7, 14, 30, 60, 100].includes(s); if (big) petals(110);
    say(big ? `${many(s, 'ليلة', 'ليلتين', 'ليالي')} ورا بعض! ثبتنا الله وإياك${nm()}.` : 'تقبل الله. ركعتين بالليل كنز.', 'happy');
  }
  save(); renderQiyam(); renderTiles();
};

/* ---------- الرسومات والأقسام ---------- */
const MOON = 'M12 -34A36 36 0 1 0 34 16A29 29 0 0 1 12 -34Z';
ART.qiyam = () => svg(`${[[34, 34], [160, 28], [176, 84], [22, 92], [128, 18]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="glow" style="animation-delay:-${i * .7}s" d="M0 -10Q1.500 -1.500 10 0Q1.500 1.500 0 10Q-1.500 1.500 -10 0Q-1.500 -1.500 0 -10Z" fill="#ffe39a"/></g>`).join('')}<g transform="translate(92 66)"><circle class="halo" r="54" fill="#ffe39a" opacity=".22"/><g class="a-swing"><path d="${MOON}" fill="#fdf3cf"/></g></g><path d="M44 150L62 122H138L156 150Z" fill="#b92f52"/><path d="M62 145l9-17h58l9 17Z" fill="none" stroke="#ffd98a" stroke-width="2.500"/><path d="M92 144q8-18 16 0Z" fill="#ffd98a"/>`);
ART.fast = () => svg(`<rect x="34" y="26" width="132" height="116" rx="16" fill="#fffdf5"/><path d="M34 56V42a16 16 0 0 1 16-16h100a16 16 0 0 1 16 16v14Z" fill="#256355"/><path d="M66 16v20M134 16v20" stroke="#ffc861" stroke-width="8" stroke-linecap="round"/>${[...Array(12)].map((_, i) => `<circle cx="${58 + i % 4 * 28}" cy="${76 + (i / 4 | 0) * 24}" r="7" fill="#dbe5e1"/>`).join('')}${[0, 1, 2].map(i => `<g transform="translate(${86 + i * 28} 100)"><circle class="glow" style="animation-delay:-${i * .8}s" r="14" fill="#ffd98a"/><circle r="9" fill="#fff" stroke="#ffc861" stroke-width="3"/></g>`).join('')}`);
{
  const { pray, sunan: su, dhikr, mushaf } = SECS.quran;
  SECS.quran = {
    pray,
    qiyam: ['قيام الليل', '#2b2a6b', () => qyStreak(), () => qyStreak() ? `${many(qyStreak(), 'ليلة', 'ليلتين', 'ليالي')} ورا بعض` : 'ركعتين كفاية للبداية', () => qyDid(night()) ? 'تقبل الله. نشوفك الليلة الجاية.' : 'مفيش ليلة صغيرة. ركعتين ونبدأ السلسلة.'],
    fast: ['الصيام', '#1f5f54', () => { const w = whiteNow(); return `${w.n} من ${w.W.length}`; }, () => hDate(key()), () => { const h = hij(key()); return isWhite(h) ? 'النهارده من الأيام البيض.' : h.d < 13 ? `الأيام البيض بعد ${daysTxt(13 - h.d)}.` : 'الأيام البيض عدت الشهر ده، والشهر الجاي نستعد لها.'; }],
    sunan: su, dhikr, mushaf
  };
}
pray = (orig => function (k, name) {
  const id = `prb:${key()}:${k}`, was = S.ev[`pr:${key()}:${k}`], first = !was && onTime(k); orig(k, name);
  if (was) unaward(id); else if (first) { setTimeout(() => award(id, BONUS), 500); if (prDone() < 5) say(`${name} في أول وقتها! 10 نقط و${ar(BONUS)} زيادة. تقبل الله${nm()}.`, 'happy'); }
})(pray);
