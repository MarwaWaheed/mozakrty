'use strict';
/* ---------- النقاط والمستويات ---------- */
const g = (m, f) => EN || S.g === 'm' ? m : f;
const LV = ['بذرة', 'برعم', 'شتلة', 'شجرة صغيرة', 'شجرة مثمرة', 'بستان'];
if (!S.ev) { S.ev = {}; S.log.forEach((l, i) => S.ev['foc:old' + i] = [l.d, l.min]); for (const d in S.pages) S.pages[d].forEach(p => S.ev[`pg:${d}:${p}`] = [d, 5]); save(); }
const total = () => Object.values(S.ev).reduce((a, e) => a + e[1], 0);
const start = n => 50 * n * (n - 1);
const level = p => { let n = 1; while (p >= start(n + 1)) n++; return n; };
const SRC = [['المذاكرة', 'نقطة على كل دقيقة، و10 على الدقيقة من الفجر للضهر', ['foc']], ['الصلاة', '10 على كل صلاة، و5 زيادة في أول نص ساعة، و20 لما الخمسة يكملوا', ['pr', 'prall', 'prb']], ['قيام الليل والصيام', '20 على كل ليلة أو يوم', ['qy', 'fast']], ['القرآن والأذكار والسنن', '5 على كل صفحة أو ذكر كامل أو سنّة', ['pg', 'dh', 'sn']], ['المهام والمراجعة', '5 على كل مهمة أو درس، و10 على مهمة الأسبوع، و2 على كل كارت', ['task', 'ex', 'rev', 'card']]];
let shown = total(), lastXY = null;
document.addEventListener('pointerdown', e => lastXY = [e.clientX, e.clientY], true);
function award(k, pts, day = key()) {
  if (S.ev[k]) return false; const was = level(total()); S.ev[k] = [day, pts]; save(); fly(pts); const now = level(total());
  if (now > was) setTimeout(() => { petals(90); chime(); say(`مستوى جديد! بقينا «${LV[Math.min(now, LV.length) - 1]}». ${g('شاطر', 'شاطرة')}${nm()}!`, 'happy'); }, 1100);
  return true;
}
function unaward(k) { if (S.ev[k]) { delete S.ev[k]; save(); score(); } }
function fly(pts) {
  const to = $('#pts').getBoundingClientRect(), hid = calm || document.hidden; if (hid) return score();
  const [x, y] = lastXY || [innerWidth / 2, innerHeight / 2], tx = to.left + to.width / 2, ty = to.top + to.height / 2;
  const mk = (cls, txt, dx, dy, delay) => {
    const e = document.createElement('div'); e.className = cls; e.textContent = txt; document.body.append(e);
    e.animate([{ transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 }, { transform: `translate(${x + dx}px,${y + dy}px) scale(1.15)`, opacity: 1, offset: .35, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `translate(${tx}px,${ty}px) scale(.4)`, opacity: .9 }], { duration: 1150, delay, fill: 'both', easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => e.remove();
  };
  mk('plus', '+' + ar(pts), 0, -60, 0);
  for (let i = 0; i < Math.min(12, 3 + pts / 3); i++) { const a = i * 2.4; mk('seed', '', Math.cos(a) * (40 + i * 5), Math.sin(a) * (40 + i * 5) - 30, i * 35); }
  setTimeout(() => { score(); $('#pts').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 420); }, 1100);
}
let cnt;
function score() {
  renderTiles(); if (window.boardDirty) window.boardDirty();
  const t = total(), n = level(t), a = start(n), b = start(n + 1), from = shown, t0 = performance.now(); shown = t; cancelAnimationFrame(cnt);
  const put = v => { $('#pts b').textContent = ar(v); }; $('#pts').setAttribute('aria-label', `${t} نقطة`);
  if (calm || from === t || document.hidden) put(t); else (function f() { const p = Math.min(1, (performance.now() - t0) / 700); put(Math.round(from + (t - from) * p)); if (p < 1) cnt = requestAnimationFrame(f); })();
  $('#lvl').innerHTML = `<small>المستوى ${ar(n)}</small><b>${LV[Math.min(n, LV.length) - 1]}</b><div class="bar"><i style="width:${(t - a) / (b - a) * 100}%"></i></div><small>فاضل ${ar(b - t)} نقطة على المستوى الجاي</small>`;
  const today = Object.entries(S.ev).filter(([, e]) => e[0] === key()), sum = L => L.reduce((s, [, e]) => s + e[1], 0), all = sum(today);
  $('#points').innerHTML = `<div class="day"><b>${ar(all)}</b><span>${all >= 100 ? 'هدف النهارده اكتمل' : `من 100، هدف النهارده`}</span></div><div class="bar big"><i style="width:${Math.min(100, all)}%"></i></div>` + SRC.map(([nme, how, ks]) => `<div class="src"><span>${nme}<small>${how}</small></span><b>${ar(sum(today.filter(([k]) => ks.includes(k.split(':')[0]))))}</b></div>`).join('') + `<button class="quiet" data-act="rename">تغيير الاسم وطريقة الكلام</button>`;
}
/* الصلاة */
function pray(k, name) {
  const id = `pr:${key()}:${k}`, all = `prall:${key()}`;
  if (S.ev[id]) { unaward(id); unaward(all); } else {
    award(id, 10); const five = PR.every(([x]) => S.ev[`pr:${key()}:${x}`]);
    if (five) { setTimeout(() => award(all, 20), 700); petals(50); say(`الخمس صلوات كملوا النهارده، ما شاء الله${nm()}!`, 'happy'); } else say(`تقبل الله صلاة ${name}. +10 نقط`, 'happy');
  }
  renderPrayers();
}

/* ---------- ميزو ---------- */
const nm = () => S.name ? ' يا ' + S.name : '';
const MIZO = `<svg viewBox="0 0 170 190" aria-hidden="true"><ellipse cx="85" cy="181" rx="42" ry="6" fill="#04191b" opacity=".25"/><g class="mz">
<path d="M85 38Q83 28 85 20" fill="none" stroke="#8fb3aa" stroke-width="5" stroke-linecap="round"/>
<path d="M85 23C81 8 66 2 51 6C55 20 70 29 85 23Z" fill="#2f8f72"/><path d="M85 21C86 4 102-6 121-2C119 15 103 27 85 21Z" fill="#5cc49a"/>
<rect x="64" y="158" width="17" height="21" rx="8" fill="#8fb3aa"/><rect x="89" y="158" width="17" height="21" rx="8" fill="#8fb3aa"/>
<rect x="51" y="112" width="68" height="55" rx="23" fill="#f4faf8" stroke="#c4d9d3" stroke-width="2.500"/>
<path d="M85 157C69 146 71 134 78 134C82 134 85 137 85 140C85 137 88 134 92 134C99 134 101 146 85 157Z" fill="#d8405f"/>
<rect x="13" y="63" width="17" height="38" rx="8.500" fill="#d8405f"/><rect x="140" y="63" width="17" height="38" rx="8.500" fill="#d8405f"/>
<rect x="22" y="34" width="126" height="93" rx="40" fill="#f4faf8" stroke="#c4d9d3" stroke-width="2.500"/><rect x="35" y="47" width="100" height="67" rx="29" fill="#16302d"/>
<path d="M48 65Q53 57 63 55" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>
<g class="open" fill="#7df0c4"><g class="pup"><rect x="56" y="66" width="14" height="22" rx="7"/><rect x="100" y="66" width="14" height="22" rx="7"/></g></g>
<g class="joy" fill="none" stroke="#7df0c4" stroke-width="6" stroke-linecap="round"><path d="M52 82Q63 66 74 82M96 82Q107 66 118 82"/></g>
<g class="shut" fill="none" stroke="#7df0c4" stroke-width="5" stroke-linecap="round"><path d="M53 76Q63 85 73 76M97 76Q107 85 117 76"/></g>
<g fill="#ff7d9a" opacity=".8"><ellipse cx="51" cy="96" rx="7" ry="4"/><ellipse cx="119" cy="96" rx="7" ry="4"/></g>
<path class="smile" d="M76 95Q85 104 94 95" fill="none" stroke="#7df0c4" stroke-width="4.500" stroke-linecap="round"/><path class="laugh" d="M73 92H97Q95 107 85 107Q75 107 73 92Z" fill="#7df0c4"/>
<g class="glasses" fill="none" stroke="#ffd98a" stroke-width="3.500"><circle cx="63" cy="77" r="17"/><circle cx="107" cy="77" r="17"/><path d="M80 75Q85 71 90 75"/></g>
<g class="armL"><path d="M56 132Q34 137 24 154" fill="none" stroke="#c4d9d3" stroke-width="12" stroke-linecap="round"/><circle cx="23" cy="156" r="9" fill="#1f6b57"/></g>
<g class="armR"><path d="M114 132Q136 137 146 154" fill="none" stroke="#c4d9d3" stroke-width="12" stroke-linecap="round"/><circle cx="147" cy="156" r="9" fill="#1f6b57"/></g>
<g class="book"><path d="M85 134Q62 123 36 131V166Q62 158 85 170Q108 158 134 166V131Q108 123 85 134Z" fill="#f7f1df" stroke="#1f6b57" stroke-width="3" stroke-linejoin="round"/><path d="M85 134V170" stroke="#b8a77f" stroke-width="2"/><path d="M46 141q16-4 30 2M46 150q16-4 30 2M94 143q14-6 30-2M94 152q14-6 30-2" fill="none" stroke="#9cb3ad" stroke-width="2.500"/><circle cx="35" cy="152" r="8" fill="#1f6b57"/><circle cx="135" cy="152" r="8" fill="#1f6b57"/></g>
<g class="mug"><path d="M128 138h26v19q0 8-13 8t-13-8Z" fill="#ffd98a"/><path d="M154 143q10 0 9 8t-10 6" fill="none" stroke="#ffd98a" stroke-width="4"/><path class="steam" d="M136 132q-4-6 0-12M146 132q-4-6 0-12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></g>
<g class="zz" fill="#fff" font-family="Readex Pro" font-weight="600"><text x="146" y="40" font-size="20">z</text><text x="160" y="22" font-size="15">z</text></g></svg>`;
let mood = 'idle', moodT, bubT, tipI = 0, asking = false;
function base() { const T = S.timer, h = new Date().getHours(); return T.ends ? (T.mode === 'focus' ? 'study' : 'tea') : (h >= 23 || h < 4) ? 'sleepy' : 'idle'; }
function setMood(m) { mood = m; $$('#mizoH,#mizoF').forEach(e => { e.dataset.m = m; }); }
function bubble(html) { $$(asking ? '#mizoF .bub' : '.bub').forEach(b => { b.innerHTML = html; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }); }
/* say: كلام ميزو. act = [نص الزرار، الحركة، القيمة] */
function say(t, m = 'happy', act) {
  bubble(`<p>${esc(t)}</p>` + (act ? `<button data-act="${act[1]}" data-v="${act[2] || ''}">${esc(act[0])}</button>` : ''));
  setMood(m); clearTimeout(moodT); clearTimeout(bubT);
  moodT = setTimeout(() => setMood(base()), 4200); bubT = setTimeout(() => { $('#mizoF .bub').hidden = true; if (S.timer.ends && !asking) $('#mizoH .bub').hidden = true; }, 7500);
}
function ask() {
  asking = true; setMood('wave');
  $('#mizoH .bub').hidden = false; $('#mizoH .bub').innerHTML = `<form data-mz="name"><p>أنا ميزو، هذاكر معاك وأفكرك باللي عليك. الاسم إيه؟</p><input name="n" maxlength="20" value="${esc(S.name || '')}" aria-label="الاسم" placeholder="الاسم"><p>ولما ننجز أقول:</p><button name="g" value="m">شاطر</button> <button name="g" value="f">شاطرة</button></form>`;
}
document.addEventListener('submit', e => { if (e.target.dataset.mz !== 'name') return; e.preventDefault(); S.name = e.target.n.value.trim(); S.g = e.submitter?.value || 'f'; save(); asking = false; strip(); tick(); renderAll(); say(`أهلًا${nm()}! ${g('دوس', 'دوسي')} عليّا في أي وقت وأقولك تعمل${g('', 'ي')} إيه.`, 'happy'); });
/* مساعدة ميزو: بيقرأ بيانات الموقع ويقترح الخطوة الجاية */
function tips() {
  const k = key(), T = [], due = S.lessons.filter(l => l.due <= k).length, cards = S.cards.filter(c => c.due <= k).length, left = dayTasks().filter(t => !tDone(t)), leftW = weekTasks().filter(t => !tDone(t));
  if (S.timer.ends) return S.timer.mode === 'focus' ? [['أنا بقرأ جنبك. فاضل ' + ar(Math.ceil(left_() / 6e4)) + ' دقيقة.', 'study'], [g('ركز', 'ركزي') + ' في حاجة واحدة بس، والباقي بعدين.', 'study'], [g('سيب', 'سيبي') + ' الموبايل بعيد شوية، أنا مراقب الوقت.', 'study']] : [[g('اشرب', 'اشربي') + ' مية و' + g('اتحرك', 'اتحركي') + ' شوية.', 'tea'], ['الراحة جزء من المذاكرة.', 'tea']];
  if (S.prayers) { const n = now5(), miss = PR.filter(([p]) => S.prayers.t[p] <= n && !S.ev[`pr:${k}:${p}`]); if (miss.length) { const m = miss.at(-1); T.push([`لو صليت${g('', 'ي')} ${m[1]}، ${g('علّم', 'علّمي')} عليها و${g('خد', 'خدي')} 10 نقط.`, 'wave', ['الصلوات', 'goto', 'quran:prSec']]); } }
  const ex = S.exams.filter(e => diff(e.d) >= 0 && e.done < e.n).sort((a, b) => a.d < b.d ? -1 : 1)[0];
  if (ex) { const d = diff(ex.d), r = ex.n - ex.done; T.push([`${ex.t} ${d ? 'بعد ' + daysTxt(d) : 'النهارده'}، وفاضل ${lessons(r)}. هدفنا النهارده ${lessons(d ? Math.ceil(r / d) : r)}.`, 'wave', ['الامتحانات', 'goto', 'study:exams']]); }
  if (due) T.push([`عندنا ${lessons(due)} للمراجعة النهارده.`, 'wave', ['يلا نراجع', 'goto', 'study:due']]);
  if (cards) T.push([`فيه ${many(cards, 'كارت', 'كارتين', 'كروت')} للمراجعة النهارده.`, 'wave', ['الكروت', 'goto', 'study:deck']]);
  if (left.length) T.push([`لسه «${left[0].t}» في مهام النهارده. نبدأ بيها؟`, 'wave', [g('ابدأ', 'ابدئي') + ' التايمر', 'toggle']]);
  if (leftW.length && [3, 4, 5].includes(new Date().getDay())) T.push([`الأسبوع قرب يخلص، ولسه «${leftW[0].t}».`, 'wave', ['المهام', 'goto', 'study:wtasks']]);
  const w = S.wardGoal - (S.pages[k] || []).length; if (w > 0) T.push([`فاضل ${many(w, 'صفحة', 'صفحتين', 'صفحات')} على ورد النهارده.`, 'wave', ['المصحف', 'goto', 'quran:ward']]);
  if (!S.subjects.length) T.push(['نضيف المواد الأول، وبعدها أقدر أساعد أكتر.', 'wave', ['إضافة مادة', 'goto', 'study:subjects']]);
  if (window.cloudDirty && !acUser && Object.keys(S.ev).length > 3) T.push(['نحفظ بياناتنا على حساب جوجل؟ كده مش هتضيع، وتظهر على أي جهاز.', 'wave', ['حفظ بياناتي', 'account']]);
  if (!T.length || !S.log.some(l => l.d === k)) T.push([`${ar(S.focus)} دقيقة بس، وأنا معاك${g('', 'ي')}.`, 'happy', [g('ابدأ', 'ابدئي') + ' التايمر', 'toggle']]);
  return T;
}
const left_ = () => left();
function tip() { if (asking && !$('#today').hidden) return; const T = tips(); say(...T[tipI++ % T.length]); }
let halfFor = 0;
function mizoTick() {
  const T = S.timer; if (mood !== base() && !['happy', 'wave'].includes(mood)) setMood(base());
  if (T.ends && T.mode === 'focus' && T.dur >= 6e5 && halfFor !== T.ends && left() < T.dur / 2 && left() > T.dur / 2 - 5000) { halfFor = T.ends; say(`نص الوقت عدى، ${g('كمل', 'كملي')}${nm()}!`, 'happy'); }
}
function initMizo() {
  $('#mizoH').innerHTML = `<div class="bub" aria-live="polite" hidden></div><button data-act="mizo" aria-label="ميزو: اقتراح الخطوة الجاية">${MIZO}</button>`;
  $('#mizoF').innerHTML = `<div class="bub" hidden></div><button data-act="mizo" aria-label="ميزو: اقتراح الخطوة الجاية">${MIZO}</button>`;
  new IntersectionObserver(es => document.body.classList.toggle('far', es.at(-1).intersectionRatio < .35), { threshold: [0, .35, .7] }).observe($('#scene'));
  setMood(base()); if (S.g == null) setTimeout(ask, calm ? 0 : 1600); else setTimeout(tip, calm ? 0 : 1800);
  addEventListener('pointermove', e => $$('.mizo').forEach(m => { const r = m.getBoundingClientRect(); if (!r.width) return; const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 200) * 5; m.style.setProperty('--ex', x / d * k + 'px'); m.style.setProperty('--ey', y / d * k + 'px'); }), { passive: true });
}
/* ---------- النوت ---------- */
function renderNotes() {
  $('#notes').innerHTML = S.notes.map(n => `<div class="note ${fresh === n.id ? 'new' : ''}"><textarea rows="5" data-in="free" data-id="${n.id}" aria-label="نوت" placeholder="مساحة للكتابة، بيتحفظ لوحده">${esc(n.t)}</textarea><button class="quiet" data-act="del" data-v="notes" data-id="${n.id}">مسح</button></div>`).join('') || '<p class="hint">أفكار، قوانين، حاجات للحفظ. كل نوت بيتحفظ لوحده.</p>';
}
/* كلام ميزو العايم بيختفي مع النزول عشان ما يغطيش على المحتوى */
let lastY = 0;
addEventListener('scroll', () => { if (Math.abs(scrollY - lastY) > 60) { lastY = scrollY; const b = $('#mizoF .bub'); if (b) b.hidden = true; } }, { passive: true });
