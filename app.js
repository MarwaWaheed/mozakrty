'use strict';
/* ---------- أدوات ---------- */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const ar = n => Number(n).toLocaleString('en-US', { useGrouping: false });
const arT = s => s;
const key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (k, n) => { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return key(d); };
const diff = k => Math.round((new Date(k + 'T12:00') - new Date(key() + 'T12:00')) / 864e5);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const daysTxt = n => n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? ar(n) + ' أيام' : ar(n) + ' يوم';
const many = (n, one, two, few) => n === 1 ? one : n === 2 ? two : ar(n) + ' ' + (n % 100 > 2 && n % 100 < 11 ? few : one);
const lessons = n => many(n, 'درس', 'درسين', 'دروس');
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const COLORS = ['#1f6b57', '#b92f52', '#3b5fa8', '#a3561a', '#76479b', '#1c7488'];
const STEPS = [1, 3, 7, 14, 30];

/* ---------- البيانات (محفوظة على الجهاز) ---------- */
const DEF = { theme: '', city: 0, focus: 25, brk: 5, tsubj: '', tasks: [], subjects: [], exams: [], lessons: [], cards: [], log: [], pages: {}, dhikr: {}, wardGoal: 2, last: null, ev: null, name: '', g: null, notes: [], reciter: 0, size: 30, timer: null, prayers: null };
let S;
try { S = { ...DEF, ...JSON.parse(localStorage.getItem('ghars') || '{}') }; } catch { S = { ...DEF }; }
const save = () => { if (window.cloudDirty) window.cloudDirty(); try { localStorage.setItem('ghars', JSON.stringify(S)); } catch { toast('مساحة التخزين مليانة، آخر تعديل ما اتحفظش'); } };

let toastT, undoS;
function toast(msg, btn, act) {
  $('#toast').innerHTML = `<span>${esc(msg)}</span>` + (btn ? `<button data-act="${act}">${btn}</button>` : '');
  $('#toast').classList.add('on'); clearTimeout(toastT);
  toastT = setTimeout(() => $('#toast').classList.remove('on'), btn ? 8000 : 3500);
}
function removeFrom(list, id) {
  undoS = JSON.stringify({ list, items: S[list] });
  S[list] = S[list].filter(x => x.id !== id); save(); renderAll(); toast('اتمسح', 'تراجع', 'undo');
}

/* ---------- صوت وبتلات ---------- */
let ac;
function chime() {
  try {
    ac = ac || new AudioContext(); ac.resume();
    [523, 659, 784].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .28;
      o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + 1.4);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.5);
    });
  } catch { }
}
function petals(n = 70) {
  if (calm) return;
  const c = $('#fx'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const P = Array.from({ length: n }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * 300, s: 5 + Math.random() * 8, v: 1.5 + Math.random() * 2.5, a: Math.random() * 6, c: ['#c8375a', '#e98aa1', '#2f8f72', '#79c3a5'][Math.random() * 4 | 0] }));
  (function f() {
    x.clearRect(0, 0, c.width, c.height); let live = 0;
    for (const p of P) {
      p.y += p.v; p.a += .03; p.x += Math.sin(p.a) * 1.3; if (p.y < c.height + 20) live++;
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.beginPath(); x.ellipse(0, 0, p.s, p.s * .5, 0, 0, 7); x.fill(); x.restore();
    }
    live ? requestAnimationFrame(f) : x.clearRect(0, 0, c.width, c.height);
  })();
}

/* ---------- المشهد والشجرة ---------- */
function phase() {
  const n = new Date(), m = n.getHours() * 60 + n.getMinutes(), t = S.prayers && S.prayers.t;
  const g = (k, d) => { if (!t) return d; const [h, x] = t[k].split(':'); return h * 60 + +x; };
  const sr = g('Sunrise', 370), mg = g('Maghrib', 1080);
  return m < g('Fajr', 290) ? 'night' : m < sr + 25 ? 'dawn' : m < mg - 35 ? 'day' : m < mg + 40 ? 'sunset' : 'night';
}
const studyPts = () => S.log.reduce((a, l) => a + l.min, 0) / 25;
const pageCount = () => Object.values(S.pages).reduce((a, p) => a + p.length, 0);
function treeSvg(pts, fruits, prev) {
  let seed = 7, slot = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const depth = Math.min(7, 2 + Math.floor(Math.log2(pts + 1))), leaves = 7 + Math.round(pts * 4), before = prev == null ? leaves : 7 + Math.round(prev * 4);
  const tips = [];
  const br = (d, len, w) => {
    const r1 = rnd(), r2 = rnd(), tip = d >= depth;
    let kids = '';
    if (!tip) for (const s of [-1, 1]) kids += `<g transform="translate(0 ${-len}) rotate(${s * (17 + rnd() * 17)})">${br(d + 1, len * (.74 + rnd() * .1), w * .68)}</g>`;
    if (d >= depth - 2) for (const a of [-55, 0, 50]) { const i = slot++; kids += `<g transform="translate(0 ${-len * (a ? .8 : 1)}) rotate(${a + r1 * 24})">@${i}@</g>`; }
    return `<g ${d < 5 ? `class="sway" style="--d:${3.5 + r2 * 3}s"` : ''}><path d="M0 2Q${(r1 - .5) * 9} ${-len / 2} 0 ${-len}" stroke-width="${Math.max(1.3, w)}"/>${kids}</g>`;
  };
  const scale = .8 + .2 * Math.min(1, pts / 40), base = depth < 4 ? 46 : 62;
  let out = br(0, base, depth < 4 ? 5 : 12);
  const order = [...Array(slot).keys()].sort((a, b) => (a * 7919 % 1009) - (b * 7919 % 1009)), rank = []; order.forEach((s, i) => rank[s] = i);
  out = out.replace(/@(\d+)@/g, (_, s) => {
    const i = rank[s]; if (i >= leaves) return '';
    const pop = i >= before ? ' pop' : '', col = ['#2f8f72', '#3fa583', '#24765d', '#5cb894'][i % 4];
    const fr = i % 3 === 0 && i / 3 < fruits ? '<g stroke="none"><circle cy="9" r="7" fill="#c8375a"/><path d="M-3 15l3-2 3 2-1 4h-4z" fill="#a02546"/></g>' : '';
    return `<path class="leaf${pop}" style="animation-delay:${Math.min(1.2, (i - before) * .05)}s" stroke="none" fill="${col}" d="M0 0C-8 -7 -6 -17 0 -23C6 -17 8 -7 0 0Z"/>${fr}`;
  });
  return `<g transform="scale(${scale})" stroke="#6d4a3a" fill="none" stroke-linecap="round">${out}</g>`;
}
/* ---------- التايمر ---------- */
const newTimer = (mode = 'focus') => ({ mode, dur: (mode === 'focus' ? S.focus : S.brk) * 6e4, left: (mode === 'focus' ? S.focus : S.brk) * 6e4, ends: 0 });
if (!S.timer) S.timer = newTimer();
const left = () => S.timer.ends ? Math.max(0, S.timer.ends - Date.now()) : S.timer.left;
const mmss = ms => { const s = Math.ceil(ms / 1000); return arT(`${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`); };
function toggle() {
  const T = S.timer; try { ac = ac || new AudioContext(); ac.resume(); } catch { }
  if (T.ends) { T.left = left(); T.ends = 0; say(g('خد', 'خدي') + ' نفس، وأنا هنا.', 'wave'); } else { T.ends = Date.now() + T.left; if (T.mode === 'focus') say(`يلا بينا${nm()}! كل دقيقة بنقطة.`, 'study'); }
  save(); tick();
}
function finish() {
  const T = S.timer;
  if (T.mode === 'focus') {
    const min = Math.round(T.dur / 6e4), dd = key(new Date(T.ends)); S.log.push({ d: dd, min, s: S.tsubj }); lastXY = null;
    S.timer = newTimer('break'); S.timer.ends = Date.now() + S.timer.left; save(); chime(); petals(); drawTree(); renderToday(); const fp = focusPts(T.ends, T.dur); showRest(fp); award('foc:' + T.ends, fp, dd); say(`${g('شاطر', 'شاطرة')}${nm()}! ${ar(fp)} نقطة جديدة.`, 'happy');
  } else { S.timer = newTimer(); save(); chime(); $('#rest').close(); say('الراحة خلصت. جلسة كمان؟', 'wave', [g('ابدأ', 'ابدئي'), 'toggle']); }
  tick();
}
let day = key(), ph0, alerted = '';
function tick() {
  if (S.timer.ends && left() <= 0) return finish();
  const T = S.timer, t = mmss(left());
  setClock(t); $('#scene').classList.toggle('run', !!T.ends); $('#tmode').textContent = T.mode === 'break' ? 'وقت الراحة' : T.ends ? 'وقت التركيز' : 'نبدأ؟'; if (T.mode === 'focus' && inBaraka()) $('#tmode').innerHTML = `<span>${T.ends ? 'وقت التركيز' : 'نبدأ؟'}</span> <span class="x10">الدقيقة بـ10 نقط لحد الضهر</span>`;
  $('#goBtn').textContent = T.ends ? 'استراحة سريعة' : T.left < T.dur ? g('كمل', 'كملي') : g('ابدأ', 'ابدئي');
  document.title = T.ends ? `${t} · ${EN ? 'Mozakrty' : 'مذاكرتي'}` : EN ? 'Mozakrty' : 'مذاكرتي'; const b = $('#rest .breath'); if (b) b.textContent = t;
  moveOrb();
  if (day !== key()) { day = key(); hOff = 0; loadPrayers(); renderAll(); }
  if (ph0 !== phase()) { ph0 = phase(); drawScene(); }
  prayerTick(); mizoTick(); remTick(); roomTick();
}
/* مواضع آيات قصيرة للراحة؛ النص نفسه بييجي من المصدر */
const RESTS = [[94, 5, 6], [13, 28, 28], [20, 25, 28], [20, 114, 114], [39, 53, 53], [2, 186, 186], [65, 3, 3], [93, 3, 5], [3, 139, 139], [29, 69, 69]];
async function showRest(min) {
  const d = $('#rest'), [s, a, b] = RESTS[Math.random() * RESTS.length | 0];
  d.innerHTML = `<div class="mizo rmz" data-m="tea">${MIZO}</div><h2 style="margin-top:0">${g('شاطر', 'شاطرة')}${esc(nm())}! ${min ? `+${ar(min)} نقطة` : 'وقت الراحة'}</h2><p class="hint">نفس بطيء مع حركة الدايرة</p><div class="breath"></div><div class="q" id="rq">سبحان الله وبحمده</div><div class="after" style="justify-content:center"><button data-act="closeRest">باقي الراحة برا</button><button class="alt" data-act="skipRest">رجوع للمذاكرة</button></div>`;
  if (!d.open) d.showModal();
  try {
    const [q, L] = await Promise.all([loadSurah(s), loadList()]);
    if ($('#rq')) $('#rq').innerHTML = q.a.slice(a - 1, b).map(x => `${esc(x.t)} <span class="no">${ar(x.i)}</span>`).join(' ') + `<p class="hint" style="font-family:Readex Pro">${esc(L[s - 1].name)}</p>`;
  } catch { }
}

/* ---------- الصلاة ---------- */
/* [الاسم، خط العرض، خط الطول، طريقة الحساب، الدولة]. الاختيار بيتحفظ برقم المكان، فأي مدينة جديدة تتضاف في الآخر */
const CITIES = [['القاهرة', 30.0444, 31.2357, 5, 'مصر'], ['الجيزة', 30.0131, 31.2089, 5, 'مصر'], ['الإسكندرية', 31.2001, 29.9187, 5, 'مصر'], ['الدقهلية (المنصورة)', 31.0409, 31.3785, 5, 'مصر'], ['الغربية (طنطا)', 30.7865, 31.0004, 5, 'مصر'], ['أسيوط', 27.1809, 31.1837, 5, 'مصر'], ['أسوان', 24.0889, 32.8998, 5, 'مصر'], ['مكة', 21.4225, 39.8262, 4, 'السعودية'], ['الرياض', 24.7136, 46.6753, 4, 'السعودية'], ['جدة', 21.4858, 39.1925, 4, 'السعودية'], ['مدينة الكويت', 29.3759, 47.9774, 9, 'الكويت'], ['دبي', 25.2048, 55.2708, 16, 'الإمارات'], ['عمّان', 31.9539, 35.9106, 23, 'الأردن'], ['القليوبية (بنها)', 30.466, 31.1848, 5, 'مصر'], ['البحيرة (دمنهور)', 31.0341, 30.4682, 5, 'مصر'], ['مطروح', 31.3543, 27.2373, 5, 'مصر'], ['كفر الشيخ', 31.1107, 30.9388, 5, 'مصر'], ['المنوفية (شبين الكوم)', 30.5526, 31.009, 5, 'مصر'], ['دمياط', 31.4165, 31.8133, 5, 'مصر'], ['الشرقية (الزقازيق)', 30.5877, 31.502, 5, 'مصر'], ['بورسعيد', 31.2653, 32.3019, 5, 'مصر'], ['الإسماعيلية', 30.5965, 32.2715, 5, 'مصر'], ['السويس', 29.9668, 32.5498, 5, 'مصر'], ['شمال سيناء (العريش)', 31.1316, 33.7984, 5, 'مصر'], ['جنوب سيناء (الطور)', 28.2417, 33.6222, 5, 'مصر'], ['الفيوم', 29.3084, 30.8428, 5, 'مصر'], ['بني سويف', 29.0661, 31.0994, 5, 'مصر'], ['المنيا', 28.1099, 30.7503, 5, 'مصر'], ['سوهاج', 26.557, 31.6948, 5, 'مصر'], ['قنا', 26.1551, 32.716, 5, 'مصر'], ['الأقصر', 25.6872, 32.6396, 5, 'مصر'], ['البحر الأحمر (الغردقة)', 27.2579, 33.8116, 5, 'مصر'], ['الوادي الجديد (الخارجة)', 25.439, 30.5586, 5, 'مصر']];
const cityOpts = () => { const bare = n => n.replace(/^ال/, ''), by = {}; CITIES.forEach((c, i) => (by[c[4]] = by[c[4]] || []).push([c[0], i])); return Object.entries(by).map(([k, L]) => `<optgroup label="${k === 'مصر' ? 'محافظات مصر' : k}">${L.sort((a, b) => bare(a[0]).localeCompare(bare(b[0]), 'ar')).map(([n, i]) => `<option value="${i}" ${i === S.city ? 'selected' : ''}>${n}</option>`).join('')}</optgroup>`).join(''); };
const PR = [['Fajr', 'الفجر'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
let prErr = false;
async function loadPrayers() {
  const c = S.city, d = key(); if (S.prayers && S.prayers.d === d && S.prayers.c === c) return renderPrayers();
  S.prayers = null; prErr = false; renderPrayers();
  try {
    const [, lat, lon, m] = CITIES[c], r = await fetch(`https://api.aladhan.com/v1/timings/${d.split('-').reverse().join('-')}?latitude=${lat}&longitude=${lon}&method=${m}`);
    if (!r.ok) throw 0; const j = await r.json(), t = {};
    for (const k of ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']) t[k] = j.data.timings[k].slice(0, 5);
    if (S.city === c) { S.prayers = { d, c, t }; save(); }
  } catch { prErr = true; }
  renderPrayers();
}
const now5 = () => new Date().toTimeString().slice(0, 5);
function renderPrayers() {
  strip();
  const p = S.prayers;
  if (!p) { $$('.prbox').forEach(b => b.innerHTML = prErr ? '<p class="hint">المواقيت ما اتحملتش، ممكن النت يكون فاصل. <button class="alt" data-act="prayers">محاولة تاني</button></p>' : '<p class="hint">بنحمل المواقيت…</p>'); return; }
  const nx = PR.find(([k]) => p.t[k] > now5());
  const html = `<div class="pr">${PR.map(x => { const [h, m] = p.t[x[0]].split(':'); const ok = !!S.ev[`pr:${key()}:${x[0]}`], soon = p.t[x[0]] > now5(); return `<button class="${x === nx ? 'next' : ''}" data-act="pray" data-v="${x[0]}" aria-pressed="${ok}" ${soon && !ok ? 'disabled' : ''} aria-label="صليت ${x[1]}">${x[1]}<b>${arT(`${h % 12 || 12}:${m}`)}</b><i>${ok ? '✓' : soon ? '' : '+' + ar(onTime(x[0]) ? 10 + BONUS : 10)}</i></button>`; }).join('')}</div>`;
  $$('.prbox').forEach(b => b.innerHTML = html); renderQiyam();
}
let lastMin;
function prayerTick() {
  const m = now5(); if (m === lastMin) return; lastMin = m; strip(); if (!S.prayers) return; renderPrayers();
  const x = PR.find(([k]) => S.prayers.t[k] === m);
  if (x && alerted !== key() + x[0]) { alerted = key() + x[0]; chime(); const run = S.timer.ends && S.timer.mode === 'focus'; toast(`حان وقت صلاة ${x[1]}`, run ? 'وقف التايمر' : '', 'toggle'); say(`حان وقت صلاة ${x[1]}. المذاكرة تستنى.`, 'wave'); }
}

/* ---------- اليوم ---------- */
const CHK = '<svg viewBox="0 0 24 24"><path d="M4 12l6 6L20 6"/></svg>';
let fresh = '', taskR = 'd';
/* r: 'd' بتتكرر كل يوم، 'w' كل أسبوع (من السبت)، ومن غيرها مرة واحدة. last = آخر فترة خلصت فيها */
const tPer = t => t.r === 'w' ? 'w' + sat(key()) : t.r === 'd' ? key() : '', tDone = t => t.r ? t.last === tPer(t) : !!t.done;
const dayTasks = () => S.tasks.filter(t => t.r === 'd' || (!t.r && (t.d === key() || !t.done))), weekTasks = () => S.tasks.filter(t => t.r === 'w');
const subj = id => S.subjects.find(s => s.id === id);
const opts = sel => '<option value="">عام</option>' + S.subjects.map(s => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.t)}</option>`).join('');
const active = k => S.log.some(l => l.d === k) || (S.pages[k] || []).length > 0;
function streak() { let k = key(), n = 0; if (!active(k)) k = addDays(k, -1); while (active(k)) { n++; k = addDays(k, -1); } return n; }
function examHtml(e, full) {
  const d = diff(e.d), rem = e.n - e.done, per = d > 0 ? Math.ceil(rem / d) : rem;
  const msg = rem <= 0 ? 'المنهج خلص، وفاضل المراجعة' : d < 0 ? 'الامتحان عدى' : d === 0 ? `فاضل ${lessons(rem)}` : `${lessons(per)} كل يوم والمنهج يخلص في الميعاد`;
  return `<div class="exam ${fresh === e.id ? 'new' : ''}"><div class="n">${d < 0 ? '✓' : d === 0 ? '0' : ar(d)}<small>${d === 0 ? 'النهارده' : d < 0 ? 'عدى' : 'يوم فاضل'}</small></div><div>${esc(e.t)}<div class="hint" style="margin:0">${msg}</div><div class="bar"><i style="width:${e.done / e.n * 100}%"></i></div></div>${full ? `<button class="alt" data-act="exam" data-v="-1" data-id="${e.id}" aria-label="نقص درس">−</button><span>${ar(e.done)} من ${ar(e.n)}</span><button data-act="exam" data-v="1" data-id="${e.id}" aria-label="درس خلص">+</button><button class="quiet" data-act="del" data-v="exams" data-id="${e.id}">مسح</button>` : ''}</div>`;
}
const DH = [['سبحان الله', 33], ['الحمد لله', 33], ['الله أكبر', 33], ['أستغفر الله', 100], ['لا إله إلا الله', 100], ['اللهم صلِّ وسلم على نبينا محمد', 10]];
function renderToday() {
  const k = key(); $('#tsubj').innerHTML = opts(S.tsubj); $('#tf').value = S.focus; $('#tb').value = S.brk;
  const ts = S.subjects.filter(s => s.days.includes(new Date().getDay()));
  $('#todaySubj').textContent = ts.length ? 'مواد النهارده: ' + ts.map(s => s.t).join('، ') : S.subjects.length ? 'مفيش مواد على جدول النهارده' : 'جدول اليوم هيظهر هنا بعد إضافة المواد وأيامها';
  const row = t => { const ok = tDone(t); return `<li class="${ok ? 'done' : ''} ${fresh === t.id ? 'new' : ''}"><button class="chk" data-act="task" data-id="${t.id}" aria-pressed="${ok}" aria-label="تم: ${esc(t.t)}">${CHK}</button><span data-raw>${esc(t.t)}</span>${t.r === 'd' ? '<small class="rep">كل يوم</small>' : ''}<button class="quiet" data-act="del" data-v="tasks" data-id="${t.id}">مسح</button></li>`; };
  const D = dayTasks(), W = weekTasks(), left7 = 7 - Math.round((new Date(k + 'T12:00') - new Date(sat(k) + 'T12:00')) / 864e5);
  const put = (id, L, empty) => { const n = L.filter(tDone).length; $('#' + id).innerHTML = L.length ? [...L].sort((x, y) => tDone(x) - tDone(y)).map(row).join('') : `<p class="hint">${empty}</p>`; $(`#${id}N`).textContent = L.length ? `${ar(n)} من ${ar(L.length)}` : ''; $(`#${id}B`).style.width = L.length ? n / L.length * 100 + '%' : 0; };
  put('tasks', D, 'مفيش مهام لليوم. نضيف واحدة صغيرة؟'); put('wtasks', W, 'حاجات بنعملها مرة كل أسبوع، زي مراجعة مادة أو ترتيب المكتب.');
  $('#wleft').textContent = left7 === 1 ? 'آخر يوم في الأسبوع' : `فاضل ${daysTxt(left7)} على الأسبوع الجديد`;
  $$('#taskR button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === taskR));
  const wk = [...Array(7)].map((_, i) => { const d = addDays(k, i - 6); return { d, m: S.log.filter(l => l.d === d).reduce((a, l) => a + l.min, 0) }; }), mx = Math.max(60, ...wk.map(x => x.m)), tot = S.log.reduce((a, l) => a + l.min, 0);
  $('#stats').innerHTML = `<div class="nums"><span><b>${ar(streak())}</b>يوم ورا بعض</span><span><b>${arT((tot / 60).toFixed(1).replace('.0', ''))}</b>ساعة مذاكرة</span><span><b>${ar(pageCount())}</b>صفحة قرآن</span></div><div class="week" role="img" aria-label="دقايق المذاكرة آخر 7 أيام: ${wk.map(x => x.m).join('، ')}">${wk.map(x => `<div>${x.m ? ar(x.m) + ' د' : ''}<i style="height:${x.m / mx * 80}px"></i>${DAYS[new Date(x.d + 'T12:00').getDay()].replace('ال', '')}</div>`).join('')}</div>`;
  renderDhikr(); strip();
}
function renderDhikr() { const c = S.dhikr[key()] || {}; $('#dhikr').innerHTML = DH.map(([t, n], i) => `<button class="dh" data-act="dhikr" data-v="${i}" style="--p:${Math.min(100, (c[i] || 0) / n * 100)}%"><span>${t}</span><span>${ar(c[i] || 0)} من ${ar(n)}</span></button>`).join(''); }

/* ---------- المواد والمراجعة ---------- */
function renderStudy() {
  const open = $$('.subj[open]').map(x => x.dataset.id);
  $('#subjects').innerHTML = S.subjects.map(s => { const m = S.log.filter(l => l.s === s.id).reduce((a, l) => a + l.min, 0); return `<details class="subj ${fresh === s.id ? 'new' : ''}" data-id="${s.id}" style="--c:${s.c}" ${open.includes(s.id) || fresh === s.id ? 'open' : ''}><summary>${esc(s.t)}<small>${m ? ar(m) + ' دقيقة مذاكرة' : 'لسه ما بدأناش'}</small></summary><div class="days">${DAYS.map((d, i) => `<button data-act="day" data-id="${s.id}" data-v="${i}" aria-pressed="${s.days.includes(i)}">${d}</button>`).join('')}</div><textarea rows="4" data-in="note" data-id="${s.id}" placeholder="ملاحظات المادة، بتتحفظ لوحدها" aria-label="ملاحظات ${esc(s.t)}">${esc(s.note)}</textarea><button class="quiet" data-act="del" data-v="subjects" data-id="${s.id}">مسح المادة</button></details>`; }).join('') || '<p class="hint">كل مادة ليها أيام في الأسبوع ومكان للملاحظات.</p>';
  $('#exams').innerHTML = [...S.exams].sort((a, b) => a.d < b.d ? -1 : 1).map(e => examHtml(e, 1)).join('') || '<p class="hint">بميعاد الامتحان وعدد الدروس، هنحسب كام درس في اليوم.</p>';
}
let flipped = false;
function renderReview() {
  $('#lsubj').innerHTML = opts(''); const k = key(), li = (l, due) => `<li class="${fresh === l.id ? 'new' : ''}"><span>${esc(l.t)}<small>${esc(subj(l.s)?.t || (l.s === 'q' ? 'حفظ قرآن' : 'عام'))} · ${due ? 'مراجعة رقم ' + ar(l.step + 1) : 'بعد ' + daysTxt(diff(l.due))}</small></span>${due ? `<button data-act="rev" data-v="1" data-id="${l.id}">فاكراه</button><button class="alt" data-act="rev" data-v="0" data-id="${l.id}">نسيته</button>` : ''}<button class="quiet" data-act="del" data-v="lessons" data-id="${l.id}">مسح</button></li>`;
  const L = [...S.lessons].sort((a, b) => a.due < b.due ? -1 : 1);
  $('#due').innerHTML = L.filter(l => l.due <= k).map(l => li(l, 1)).join('') || '<p class="hint">مفيش مراجعات النهارده.</p>';
  $('#later').innerHTML = L.filter(l => l.due > k).map(l => li(l)).join('') || '<p class="hint">الدروس الجديدة بتستنى هنا لحد ميعادها.</p>';
  const D = S.cards.filter(c => c.due <= k), c = D[0]; flipped = false;
  $('#deck').innerHTML = c ? `<p class="hint">${ar(D.length)} للمراجعة. الكارت بيتقلب بضغطة.</p><div class="flip"><button data-act="flip"><span>${esc(c.q)}</span><span aria-hidden="true">${esc(c.a)}</span></button></div><div class="after"><button data-act="card" data-v="1" data-id="${c.id}">عرفتها</button><button class="alt" data-act="card" data-v="0" data-id="${c.id}">أعيدها</button><button class="quiet" data-act="del" data-v="cards" data-id="${c.id}">مسح</button></div>` : `<p class="hint">${S.cards.length ? 'كروت النهارده خلصت.' : 'سؤال وإجابته، والكارت بيرجع في ميعاد مراجعته.'}</p>`;
}
function advance(x, ok) { x.step = ok ? x.step + 1 : 0; x.due = addDays(key(), ok ? STEPS[Math.min(x.step, STEPS.length - 1)] : 1); }

/* ---------- القرآن ---------- */
const RECITERS = [['مشاري العفاسي', 'ar.alafasy', 128], ['محمود خليل الحصري', 'ar.husary', 128], ['محمد صديق المنشاوي', 'ar.minshawi', 128], ['عبد الباسط عبد الصمد', 'ar.abdulbasitmurattal', 192], ['ماهر المعيقلي', 'ar.mahermuaiqly', 128]];
const mem = {}, db = new Promise(r => { try { const q = indexedDB.open('ghars', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } });
async function cached(k, get) {
  if (mem[k]) return mem[k]; const d = await db;
  const old = d && await new Promise(r => { const q = d.transaction('k').objectStore('k').get(k); q.onsuccess = () => r(q.result); q.onerror = () => r(); });
  if (old) return mem[k] = old; const v = await get(); mem[k] = v;
  if (d) try { d.transaction('k', 'readwrite').objectStore('k').put(v, k); } catch { } return v;
}
const api = async p => { const r = await fetch('https://api.alquran.cloud/v1/' + p); if (!r.ok) throw Error(r.status); return (await r.json()).data; };
const loadList = () => cached(EN ? 'liste' : 'list', async () => (await api('surah')).map(s => ({ n: s.number, name: EN ? 'Surah ' + s.englishName : s.name, c: s.numberOfAyahs })));
/* المصدر بيحط البسملة في أول الآية الأولى، فبنفصلها (أول 4 كلمات) ما عدا الفاتحة والتوبة */
const loadSurah = n => cached((EN ? 'e' : 's') + n, async () => {
  const [q, t] = await api(`surah/${n}/editions/quran-uthmani,${EN ? 'en.sahih' : 'ar.muyassar'}`); let bsm = '';
  const a = q.ayahs.map((x, i) => ({ g: x.number, i: x.numberInSurah, p: x.page, t: x.text.replace(/\ufeff/g, '').trim(), f: t.ayahs[i].text }));
  if (n !== 1 && n !== 9) { const w = a[0].t.split(' '); bsm = w.slice(0, 4).join(' '); a[0].t = w.slice(4).join(' '); }
  return { n, bsm, a };
});
const norm = s => s.normalize('NFD').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/^سوره\s*/, '').toLowerCase();
let LIST = [], cur = null, sel = -1, hz = null, seq = 0;
async function initQuran() {
  if (LIST.length) return; $('#slist').innerHTML = '<p class="hint">بنحمل السور…</p>';
  try { LIST = await loadList(); renderList(); openSurah(S.last ? S.last.s : 1); }
  catch { $('#slist').innerHTML = '<p class="hint">السور ما اتحملتش، ممكن النت يكون فاصل. <button data-act="retry">محاولة تاني</button></p>'; }
}
function renderList() {
  const q = norm($('#qs').value.trim());
  $('#slist').innerHTML = LIST.filter(s => norm(s.name).includes(q)).map(s => `<button data-act="surah" data-v="${s.n}" ${cur && cur.n === s.n ? 'aria-current="true"' : ''}><i>${ar(s.n)}</i>${esc(s.name.replace(/^\S+\s/, ''))}<small>${ar(s.c)} آية</small></button>`).join('') || '<p class="hint">مفيش سورة بالاسم ده.</p>';
}
async function openSurah(n, at) {
  const my = ++seq; hz = null; sel = -1; $('#sheet').hidden = true; $('#text').innerHTML = '<p class="hint" style="font-family:Readex Pro">بنحمل السورة…</p>';
  try { const d = await loadSurah(n); if (my !== seq) return; cur = d; }
  catch { if (my === seq) $('#text').innerHTML = `<p class="hint" style="font-family:Readex Pro">السورة ما اتحملتش. <button data-act="surah" data-v="${n}">محاولة تاني</button></p>`; return; }
  renderList(); renderReader(); markPlay();
  if (at) { $(`.ay[data-i="${at - 1}"]`)?.scrollIntoView({ block: 'center' }); }
}
function renderWard() {
  const n = (S.pages[key()] || []).length, l = S.last;
  $('#ward').innerHTML = `<h2 style="margin-top:8px">ورد النهارده</h2>${ar(n)} من <input type="number" min="1" max="100" value="${S.wardGoal}" data-ch="goal" style="width:68px;padding:3px 8px" aria-label="صفحات الورد"> صفحات<div class="bar"><i style="width:${Math.min(100, n / S.wardGoal * 100)}%"></i></div>` + (l && LIST.length ? `<button class="alt" data-act="resume" style="margin-top:12px">متابعة من ${esc(LIST[l.s - 1].name.replace(/^\S+\s/, ''))}، آية ${ar(l.i)}</button>` : '');
}
function renderReader() {
  renderWard(); if (!cur) return;
  $('#rbar').innerHTML = `<h2 class="pt">${esc(LIST[cur.n - 1].name)}</h2><button data-act="playAll">استماع</button><button class="alt" data-act="hifz">${hz ? 'رجوع للقراءة' : 'حفظ'}</button><select data-ch="reciter" aria-label="القارئ">${RECITERS.map((r, i) => `<option value="${i}" ${i == S.reciter ? 'selected' : ''}>${r[0]}</option>`).join('')}</select><button class="alt" data-act="size" data-v="-3" aria-label="تصغير الخط">−</button><button class="alt" data-act="size" data-v="3" aria-label="تكبير الخط">+</button>`;
  document.documentElement.style.setProperty('--q', S.size + 'px');
  $('#hifz').hidden = !hz; if (hz) return renderHifz();
  times(S.reciter);
  const read = S.pages[key()] || [], A = cur.a;
  $('#text').innerHTML = (cur.bsm ? `<p class="bsm">${esc(cur.bsm)}</p>` : '') + A.map((x, i) => `<span class="ay" data-act="ay" data-i="${i}">${esc(x.t)}<span class="no">${ar(x.i)}</span></span> ` + (i === A.length - 1 || A[i + 1].p !== x.p ? `<div class="pg">صفحة ${ar(x.p)}<button class="${read.includes(x.p) ? 'ok' : ''}" data-act="page" data-v="${x.p}" data-i="${i}">${read.includes(x.p) ? 'اتقرت' : 'قريتها'}</button></div>` : '')).join('');
}
function openSheet(i) {
  sel = i; const x = cur.a[i]; $$('.ay').forEach(e => e.classList.toggle('sel', +e.dataset.i === i));
  $('#sheet').hidden = false; $('#sheet').innerHTML = `<div class="split"><b>التفسير الميسر، آية ${ar(x.i)}</b><button class="quiet" data-act="closeSheet">إغلاق</button></div><p>${esc(x.f)}</p><div class="after" style="margin:0"><button data-act="playHere">استماع من هنا</button><button class="alt" data-act="mark">وقفت هنا</button><button class="alt" data-act="hifzHere">حفظ من هنا</button></div>`;
}
/* الحفظ */
function startHifz(i = 0) { hz = { from: i + 1, to: Math.min(cur.a.length, i + 5), rep: 3, lv: 0 }; $('#sheet').hidden = true; renderReader(); }
function renderHifz() {
  const n = cur.a.length;
  $('#hifz').innerHTML = `<div class="row wrap"><label>من آية <input type="number" min="1" max="${n}" value="${hz.from}" data-ch="hfrom"></label><label>لآية <input type="number" min="1" max="${n}" value="${hz.to}" data-ch="hto"></label><label>تكرار كل آية <input type="number" min="1" max="50" value="${hz.rep}" data-ch="hrep"></label><button data-act="playHifz">استماع وتكرار</button></div><div class="after" style="margin-bottom:0"><button class="alt" data-act="lv" data-v="-1" ${hz.lv ? '' : 'disabled'}>إظهار أكتر</button><button data-act="lv" data-v="1" ${hz.lv < 4 ? '' : 'disabled'}>إخفاء أكتر</button><button class="alt" data-act="hdone">حفظتها، للمراجعة بكرة</button></div><p class="hint" style="margin-bottom:0">${['نسمع مع القارئ الأول، وبعدين نخفي كلمات بالتدريج.', 'ربع الكلمات مخفي. الكلمة بتظهر بضغطة.', 'نص الكلمات مخفي.', 'تلات تربع الكلمات مخفي.', 'كله مخفي، وقت التسميع!'][hz.lv]}</p>`;
  let k = 0;
  $('#text').innerHTML = cur.a.slice(hz.from - 1, hz.to).map(x => `<span class="ay" data-i="${x.i - 1}">${x.t.split(' ').map(w => `<span class="w ${[0, 2, 1, 3][k++ % 4] < hz.lv ? 'h' : ''}" data-act="peek">${esc(w)}</span>`).join(' ')}<span class="no">${ar(x.i)}</span></span> `).join('');
}
/* المشغل: السورة بتشتغل من تسجيل واحد متصل، وتوقيت الآيات في recitation/ بيعرّفنا إحنا فين.
   لو التسجيل مش متاح بنرجع لملف لكل آية. */
const au = $('#au'); let pl = null; const TIMES = {};
const url = g => { const r = RECITERS[S.reciter]; return `https://cdn.islamic.network/quran/audio/${r[2]}/${r[1]}/${g}.mp3`; };
const fullUrl = (d, n) => d.alt[n] || d.base + String(n).padStart(d.pad, '0') + '.mp3';
const times = k => TIMES[k] = TIMES[k] || fetch(`recitation/${k}.json`).then(r => r.ok ? r.json() : Promise.reject()).then(d => TIMES[k] = d).catch(() => { delete TIMES[k]; return null; });
const setSrc = u => { if (au.dataset.u !== u || au.error) { au.dataset.u = u; au.src = u; } };
const runAu = () => au.play().catch(e => { if (e.name === 'NotAllowedError') drawPlayer(); });
function seek(ms) { const p = pl, f = () => { if (pl === p) au.currentTime = ms / 1000; }; if (au.readyState) f(); else au.addEventListener('loadedmetadata', f, { once: true }); }
function play(from, to, rep = 1) { pl = { n: cur.n, a: cur.a, i: from, to, rep, r: 1 }; loadAy(); }
async function loadAy() {
  const p = pl, T = TIMES[S.reciter]; p.s = null; drawPlayer(); markPlay(true);
  if (!p.solo) { const d = T && T.t ? T : await times(S.reciter); if (pl !== p) return; if (d && d.t[p.n - 1].length === p.a.length + 1) { p.s = d.t[p.n - 1]; p.u = fullUrl(d, p.n); } }
  if (p.s) { setSrc(p.u); seek(p.i || p.rep > 1 ? p.s[p.i] : 0); return runAu(); }
  setSrc(url(p.a[p.i].g)); if (au.readyState) au.currentTime = 0; runAu(); if (p.i < p.to) new Audio().src = url(p.a[p.i + 1].g);
}
const endPlay = () => { pl = null; au.pause(); drawPlayer(); markPlay(); };
/* بنتابع مكاننا في التسجيل: نعلّم الآية، ونكررها في الحفظ، ونقف عند آخر آية مطلوبة */
function follow(end) {
  if (!pl || !pl.s || au.seeking || !au.readyState || au.dataset.u !== pl.u || (au.paused && !end)) return;
  const t = end === true ? Infinity : au.currentTime * 1000, s = pl.s, i = pl.i;
  if (t >= s[i + 1]) {
    if (pl.r < pl.rep) { pl.r++; seek(s[i]); if (end === true) runAu(); return drawPlayer(); }
    if (i >= pl.to) return end === true || pl.to < pl.a.length - 1 ? endPlay() : undefined;
    do { pl.i++; } while (pl.rep === 1 && pl.i < pl.to && t >= s[pl.i + 1]); pl.r = 1; drawPlayer(); markPlay(true); if (end === true) endPlay();
  }
}
setInterval(follow, 50);
function drawPlayer() {
  const p = $('#player'); p.hidden = !pl; if (!pl) return; p.classList.toggle('playing', !au.paused);
  p.innerHTML = `<div class="eq"><i></i><i></i><i></i></div><span>${esc(LIST[pl.n - 1].name)}، آية ${ar(pl.a[pl.i].i)}${pl.rep > 1 ? ` · تكرار ${ar(pl.r)} من ${ar(pl.rep)}` : ''}</span><button data-act="pause">${au.paused ? 'تشغيل' : 'إيقاف'}</button><button class="quiet" data-act="stop">إغلاق</button>`;
}
function markPlay(scroll) {
  $$('.ay.play').forEach(e => e.classList.remove('play')); if (!pl || !cur || pl.n !== cur.n) return;
  const e = $(`.ay[data-i="${pl.i}"]`); if (e) { e.classList.add('play'); if (scroll && !$('#quran').hidden) e.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }
}
au.onplay = au.onpause = drawPlayer;
au.onended = () => { if (!pl) return; if (pl.s) return follow(true); if (pl.r < pl.rep) pl.r++; else if (pl.i < pl.to) { pl.i++; pl.r = 1; } else return endPlay(); loadAy(); };
au.onerror = () => { if (!pl) return; if (pl.s) { pl.solo = true; return loadAy(); } toast('الصوت ما اشتغلش، ممكن النت فاصل أو القارئ محتاج يتغير'); };

/* ---------- الأحداث ---------- */
function tab(v) { document.body.dataset.tab = v; $$('main>section').forEach(s => s.hidden = s.id !== v); $$('#nav button').forEach(b => b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); $('#sheet').hidden = true; history.replaceState(null, '', '#' + v); scrollTo(0, 0); if (v === 'today') { renderToday(); drawScene(); } if (SECS[v]) openSec(v, CUR[v], true); if (v === 'quran') { renderWard(); initQuran(); } }
function theme(t) { document.documentElement.dataset.theme = t; S.theme = t; save(); }
function renderAll() { renderToday(); renderStudy(); renderReview(); renderWard(); renderNotes(); renderSunan(); segs(); renderDates(); renderFast(); renderQiyam(); renderRoom(); renderRem(); ring(); score(); fresh = ''; }
const find = (l, id) => S[l].find(x => x.id === id);
function tipNow() { tip(); }
const toReader = () => $('.reader').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
const ACT = {
  lang: () => setLang(EN ? 'ar' : 'en'),
  mizo: tipNow, pray: d => pray(d.v, PR.find(x => x[0] === d.v)[1]), rename: () => { tab('today'); ask(); }, note: () => { fresh = uid(); S.notes.unshift({ id: fresh, t: '' }); save(); renderAll(); $('#notes textarea').focus(); },
  goto: d => { const [v, id] = d.v.split(':'); if ($('#' + v).hidden) tab(v); $('#' + id).scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); },
  tab: d => tab(d.v), theme: () => theme(S.theme === 'dark' ? 'light' : 'dark'), toggle: () => { $('#toast').classList.remove('on'); toggle(); }, demo: () => demo(), zen: () => zen(!document.body.classList.contains('zen')), prayers: loadPrayers, retry: initQuran,
  reset: () => { S.timer = newTimer(); save(); tick(); },
  undo: () => { if (!undoS) return; const u = JSON.parse(undoS); S[u.list] = u.items; undoS = null; save(); renderAll(); $('#toast').classList.remove('on'); },
  del: d => removeFrom(d.v, d.id),
  task: d => {
    const t = find('tasks', d.id), was = tDone(t), id = ['task', t.id, tPer(t)].filter(Boolean).join(':'), wk = t.r === 'w';
    if (t.r) t.last = was ? '' : tPer(t); else { t.done = !was; t.d = key(); } save();
    if (was) unaward(id); else if (award(id, wk ? 10 : 5)) say(`${g('شاطر', 'شاطرة')}${nm()}! ${wk ? 'مهمة الأسبوع خلصت.' : 'مهمة خلصت.'}`, 'happy');
    renderToday(); renderTiles(); $(`[data-act=task][data-id="${d.id}"]`)?.focus(); if (was) return; const L = wk ? weekTasks() : dayTasks();
    if (L.every(tDone)) { petals(50); say(`${wk ? 'كل مهام الأسبوع خلصت!' : 'كل مهام النهارده خلصت!'} ${g('شاطر', 'شاطرة')}${nm()}!`, 'happy'); }
  },
  tr: d => { taskR = d.v; $$('#taskR button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === taskR)); $('[data-form=task] input').focus(); },
  exam: d => { const e = find('exams', d.id), was = e.done; e.done = Math.max(0, Math.min(e.n, e.done + +d.v)); save(); if (e.done > was) award(`ex:${e.id}:${e.done}`, 5); else if (e.done < was) unaward(`ex:${e.id}:${was}`); renderStudy(); if (e.done === e.n && was < e.n) petals(); },
  day: d => { const s = find('subjects', d.id), v = +d.v; s.days = s.days.includes(v) ? s.days.filter(x => x !== v) : [...s.days, v]; save(); renderStudy(); },
  dhikr: (d, el) => { const k = key(), c = S.dhikr[k] || {}, n = DH[d.v][1]; if ((c[d.v] || 0) >= n) c[d.v] = 0; else c[d.v] = (c[d.v] || 0) + 1; S.dhikr = { [k]: c }; save(); el.style.setProperty('--p', c[d.v] / n * 100 + '%'); el.lastElementChild.textContent = `${ar(c[d.v])} من ${ar(n)}`; if (c[d.v] === n) { petals(25); award(`dh:${k}:${d.v}`, 5); } },
  rev: d => { const l = find('lessons', d.id); advance(l, +d.v); save(); renderReview(); award(`rev:${l.id}:${key()}`, 5); say(+d.v ? `${g('شاطر', 'شاطرة')}${nm()}! الدرس هيرجع بعد ${daysTxt(diff(l.due))}.` : 'عادي، النسيان جزء من الحفظ. هنراجعه بكرة.', +d.v ? 'happy' : 'wave'); },
  flip: (d, el) => { flipped = !flipped; el.classList.toggle('on', flipped); el.children[0].ariaHidden = flipped; el.children[1].ariaHidden = !flipped; },
  card: d => { const c = find('cards', d.id); if (+d.v) { advance(c, 1); award(`card:${c.id}:${key()}`, 2); } else { c.step = 0; S.cards = [...S.cards.filter(x => x !== c), c]; } save(); renderReview(); },
  closeRest: () => $('#rest').close(), skipRest: () => { $('#rest').close(); S.timer = newTimer(); save(); tick(); },
  surah: d => openSurah(+d.v).then(() => { if (innerWidth <= 800 || $('.reader').getBoundingClientRect().top < 0) toReader(); }), resume: () => openSurah(S.last.s, S.last.i), ay: d => openSheet(+d.i), closeSheet: () => { $('#sheet').hidden = true; $$('.ay.sel').forEach(e => e.classList.remove('sel')); },
  playAll: () => play(0, cur.a.length - 1), playHere: () => { play(sel, cur.a.length - 1); ACT.closeSheet(); }, pause: () => au.paused ? au.play() : au.pause(), stop: endPlay,
  mark: () => { S.last = { s: cur.n, i: cur.a[sel].i }; save(); renderWard(); ACT.closeSheet(); toast('حفظنا مكانك'); },
  size: d => { S.size = Math.max(21, Math.min(54, S.size + +d.v)); save(); document.documentElement.style.setProperty('--q', S.size + 'px'); },
  page: d => { const k = key(), p = +d.v, a = S.pages[k] || []; const on = !a.includes(p); S.pages[k] = on ? [...a, p] : a.filter(x => x !== p); if (on) S.last = { s: cur.n, i: cur.a[Math.min(+d.i + 1, cur.a.length - 1)].i }; save(); renderReader(); markPlay(); if (on) award(`pg:${k}:${p}`, 5); else unaward(`pg:${k}:${p}`); if (on && S.pages[k].length === S.wardGoal) { petals(); say(`ورد النهارده خلص، تقبل الله${nm()}.`, 'happy'); } },
  hifz: () => { if (hz) { hz = null; renderReader(); markPlay(); } else startHifz(); }, hifzHere: () => { startHifz(sel); toReader(); }, playHifz: () => play(hz.from - 1, hz.to - 1, hz.rep),
  lv: d => { hz.lv = Math.max(0, Math.min(4, hz.lv + +d.v)); renderHifz(); markPlay(); }, peek: (d, el) => el.classList.toggle('h', false),
  hdone: () => { S.lessons.push({ id: uid(), t: `${LIST[cur.n - 1].name.replace(/^\S+\s/, '')} من آية ${ar(hz.from)} إلى ${ar(hz.to)}`, s: 'q', step: 0, due: addDays(key(), 1) }); save(); renderReview(); petals(); say('ما شاء الله! هنراجعها بكرة.', 'happy'); }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el) ACT[el.dataset.act](el.dataset, el); });
const num = (el, d) => { const v = Math.round(+el.value) || d; return el.value = Math.max(+el.min, Math.min(+el.max, v)); };
document.addEventListener('change', e => {
  const el = e.target, c = el.dataset.ch; if (!c) return;
  if (c === 'tsubj') S.tsubj = el.value;
  if (c === 'focus' || c === 'brk') { S[c] = num(el, DEF[c]); const T = S.timer; if (!T.ends && T.left === T.dur) { S.timer = newTimer(T.mode); tick(); } else toast('المدة الجديدة هتبدأ من الجلسة الجاية'); }
  if (c === 'city') { S.city = +el.value; loadPrayers().then(drawScene); }
  if (c === 'goal') { S.wardGoal = num(el, 2); renderWard(); }
  if (c === 'reciter') { S.reciter = +el.value; if (pl && !au.paused) { pl.solo = false; loadAy(); } else { if (pl) endPlay(); times(S.reciter); } }
  if (c[0] === 'h') { hz[c.slice(1)] = num(el, 1); if (hz.to < hz.from) c === 'hto' ? hz.from = hz.to : hz.to = hz.from; renderHifz(); }
  save();
});
document.addEventListener('input', e => { if (e.target.id === 'qs') renderList(); if (e.target.dataset.in === 'free') { find('notes', e.target.dataset.id).t = e.target.value; save(); } if (e.target.dataset.in === 'note') { find('subjects', e.target.dataset.id).note = e.target.value; save(); } });
const FORM = {
  task: f => S.tasks.push({ id: fresh, t: f.t, d: key(), done: false, ...(taskR === 'o' ? {} : { r: taskR }) }),
  subject: f => S.subjects.push({ id: fresh, t: f.t, c: COLORS[S.subjects.length % COLORS.length], days: [], note: '' }),
  exam: f => S.exams.push({ id: fresh, t: f.t, d: f.d, n: Math.max(1, +f.n), done: 0 }),
  lesson: f => S.lessons.push({ id: fresh, t: f.t, s: f.s, step: 0, due: addDays(key(), 1) }),
  card: f => S.cards.push({ id: fresh, q: f.q, a: f.a, step: 0, due: key() })
};
document.addEventListener('submit', e => {
  const k = e.target.dataset.form; if (!k) return; e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
  for (const x in f) { f[x] = f[x].trim(); if (!f[x] && x !== 's') return; }
  fresh = uid(); FORM[k](f); save(); e.target.reset(); renderAll();
});
