'use strict';
/* ---------- رسومات الأقسام المتحركة (كلها 200×160) ---------- */
const svg = s => `<svg viewBox="0 0 200 160" aria-hidden="true">${s}</svg>`;
const nextExam = () => S.exams.filter(e => diff(e.d) >= 0).sort((a, b) => a.d < b.d ? -1 : 1)[0];
const PENCIL = '<path d="M0 0L6 -16L48 -58L58 -48L16 -6Z" fill="#ffd98a"/><path d="M0 0L6 -16L16 -6Z" fill="#f7e6cf"/><path d="M48 -58L58 -48L64 -54Q66 -60 60 -64T54 -64Z" fill="#e8657f"/>';
const ART = {
  focus: () => svg(`<g class="a-glass"><path d="M62 26H138Q136 62 106 80Q136 98 138 134H62Q64 98 94 80Q64 62 62 26Z" fill="#dff3f1" fill-opacity=".92"/><path class="a-sandt" d="M70 46H130Q124 64 100 78Q76 64 70 46Z" fill="#ffc861"/><path class="a-sandb" d="M68 134Q74 104 100 100Q126 104 132 134Z" fill="#ffc861"/><path class="a-stream" d="M100 78V130" stroke="#ffc861" stroke-width="4" stroke-dasharray="5 5"/><path d="M54 22H146M54 138H146" stroke="#b92f52" stroke-width="13" stroke-linecap="round"/></g>`),
  points: () => svg(`${[0, 1, 2, 3, 4].map(i => `<g transform="translate(${[84, 112, 98, 76, 122][i]} 0)"><path class="a-fallin" style="animation-delay:${i * .55}s" d="M0 0C-9 7 -9 19 0 23C9 19 9 7 0 0Z" fill="${i % 2 ? '#ffc861' : '#e8657f'}"/></g>`).join('')}<path d="M62 58H138V70Q152 78 152 94V132Q152 148 136 148H64Q48 148 48 132V94Q48 78 62 70Z" fill="#bfe6e2" fill-opacity=".55"/><path d="M55 104Q78 96 100 104T145 104V132Q145 142 135 142H65Q55 142 55 132Z" fill="#d8405f"/>${[[70, 120], [88, 128], [104, 117], [122, 128], [134, 116], [78, 108], [114, 106]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="8" fill="#f08aa0"/>`).join('')}<path d="M58 54H142" stroke="#c99a5b" stroke-width="12" stroke-linecap="round"/><path d="M62 84Q56 90 57 102" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>`),
  stats: () => svg(`<path d="M16 142H184" stroke="#8a5a2b" stroke-width="10" stroke-linecap="round"/>${[[42, 36], [80, 62], [118, 84], [156, 112]].map(([x, H], i) => `<g transform="translate(${x} 138)"><g class="a-grow" style="animation-delay:${i * .3}s"><path d="M0 0V${-H}" stroke="#3fa583" stroke-width="6" stroke-linecap="round"/><path d="M0 ${-H * .45}q-20 -3 -22 -19q19 1 22 19M0 ${-H * .6}q20 -3 22 -19q-19 1 -22 19" fill="#5cb894"/><circle cy="${-H - 4}" r="${8 + i * 1.5}" fill="${i === 3 ? '#ffc861' : '#e8657f'}"/></g></g>`).join('')}`),
  rem: () => svg(`<g class="a-ring"><path d="M56 40L36 56M144 40L164 56" stroke="#ffc861" stroke-width="15" stroke-linecap="round"/><path d="M68 132L56 148M132 132L144 148" stroke="#1f3b52" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="88" r="54" fill="#d8405f"/><circle cx="100" cy="88" r="42" fill="#fffdf5"/><path d="M100 88V60M100 88L120 98" stroke="#1f3b52" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="88" r="5" fill="#1f3b52"/><path d="M91 30H109" stroke="#1f3b52" stroke-width="8" stroke-linecap="round"/></g><path class="a-buzz" d="M22 78q-8 12 0 24M178 78q8 12 0 24M10 72q-12 18 0 36M190 72q12 18 0 36" fill="none" stroke="#ffc861" stroke-width="4" stroke-linecap="round"/>`),
  tasks: () => svg(`<rect x="48" y="18" width="100" height="130" rx="12" fill="#c99a5b"/><rect x="57" y="30" width="82" height="110" rx="5" fill="#fffdf5"/><rect x="78" y="10" width="40" height="20" rx="7" fill="#7f9a94"/>${[0, 1, 2].map(i => `<g transform="translate(66 ${46 + i * 30})"><rect width="18" height="18" rx="5" fill="none" stroke="#1f6b57" stroke-width="3"/><path class="a-draw" style="animation-delay:${i * .9}s" d="M4 9l5 5L19 1" fill="none" stroke="#d8405f" stroke-width="4" stroke-linecap="round" pathLength="1"/><path d="M27 9h${[36, 28, 33][i]}" stroke="#b9c9c4" stroke-width="5" stroke-linecap="round"/></g>`).join('')}<g transform="translate(132 122)"><g class="a-bob">${PENCIL}</g></g>`),
  subjects: () => { const c = S.subjects.map(s => s.c), d = ['#2f8f72', '#d8405f', '#5c86d6', '#ffc861']; return svg([0, 1, 2, 3].map(i => `<g class="a-hop" style="animation-delay:${i * .25}s"><g transform="translate(${[38, 48, 34, 52][i]} ${118 - i * 27})"><rect width="${[124, 104, 128, 96][i]}" height="25" rx="5" fill="${c[i] || d[i]}" stroke="#fff" stroke-opacity=".35"/><path d="M8 7h${[112, 92, 116, 84][i]}M8 18h${[112, 92, 116, 84][i]}" stroke="#fff" stroke-opacity=".4" stroke-width="2"/><rect x="18" width="9" height="25" fill="#fff" opacity=".35"/></g></g>`).join('') + '<path class="a-spin" style="transform-origin:160px 30px" d="M160 14l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#ffd98a"/>'); },
  exams: () => { const e = nextExam(); return svg(`<rect x="30" y="28" width="112" height="112" rx="14" fill="#fffdf5"/><path d="M30 58V42a14 14 0 0 1 14-14h84a14 14 0 0 1 14 14v16Z" fill="#e8657f"/><path d="M58 18v20M114 18v20" stroke="#fff" stroke-width="8" stroke-linecap="round"/><text x="86" y="116" text-anchor="middle" font-size="${e && diff(e.d) > 99 ? 38 : 50}" font-weight="600" fill="#a03a55" font-family="Readex Pro">${e ? ar(diff(e.d)) : '؟'}</text><path class="a-page" d="M30 58h112v68a14 14 0 0 1-14 14H44a14 14 0 0 1-14-14Z" fill="#fff0d8"/><g transform="translate(150 118)"><circle r="31" fill="#1f3b52"/><circle r="25" fill="#fff"/><path class="a-spin2" d="M0 3V-18" stroke="#d8405f" stroke-width="3.500" stroke-linecap="round"/><path class="a-spin" style="transform-origin:0 0;animation-duration:36s" d="M0 2V-11" stroke="#1f3b52" stroke-width="4.500" stroke-linecap="round"/><circle r="3.500" fill="#1f3b52"/></g>`); },
  review: () => { const X = [22, 60, 98, 136, 176], Y = [122, 100, 108, 82, 56]; return svg(`<path d="M22 122Q40 100 60 100T98 108T136 82T176 56" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>${X.map((x, i) => `<g transform="translate(${x} ${Y[i]})"><circle r="${13 + i}" fill="${['#8f6fc4', '#a98be0', '#5cb894', '#3fa583', '#ffd98a'][i]}"/><text y="5" text-anchor="middle" font-size="14" font-weight="600" fill="#1d1a2b" font-family="Readex Pro">${ar(STEPS[i])}</text></g>`).join('')}<g class="a-steps"><path d="M0 0C-12 -9 -10 -25 0 -34C10 -25 12 -9 0 0Z" fill="#e8657f"/><circle cx="-3" cy="-13" r="1.800" fill="#1d1a2b"/><circle cx="4" cy="-13" r="1.800" fill="#1d1a2b"/></g>`); },
  cards: () => svg(`<g transform="rotate(-15 90 150)"><rect x="52" y="36" width="82" height="108" rx="12" fill="#ffd98a"/></g><g transform="rotate(12 110 150)"><rect x="62" y="34" width="82" height="108" rx="12" fill="#5cb894"/></g><g class="a-flip"><rect x="58" y="30" width="84" height="112" rx="12" fill="#fffdf5"/><text class="a-q" x="100" y="104" text-anchor="middle" font-size="56" font-weight="600" fill="#99550f" font-family="Readex Pro">؟</text><path class="a-ok" d="M80 88l14 15 27-32" fill="none" stroke="#1f6b57" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>`),
  notes: () => svg(`<rect x="34" y="20" width="116" height="122" rx="10" fill="#fff3c4" transform="rotate(-4 92 80)"/>${[50, 74, 98].map((y, i) => `<path class="a-draw" style="animation-delay:${i * .9}s" d="M132 ${y}q-9 -8 -18 0t-18 0t-18 0t-18 0" fill="none" stroke="#1c7488" stroke-width="4.500" stroke-linecap="round" pathLength="1"/>`).join('')}<g class="a-write">${PENCIL}</g>`),
  pray: () => svg(`<path d="M18 150V78Q18 14 100 6Q182 14 182 78V150Z" fill="#101f42"/><path d="M27 150V80Q27 24 100 15Q173 24 173 80V150Z" fill="#33588a"/><g class="a-day"><circle cx="100" cy="34" r="11" fill="#ffdc6b"/></g>${[[54, 48], [80, 38], [142, 52], [120, 70], [48, 78]].map(([x, y], i) => `<circle class="star" style="animation-delay:-${i * .7}s" cx="${x}" cy="${y}" r="1.800" fill="#fff"/>`).join('')}<g fill="#13294d"><path d="M66 128V104h68v24ZM74 104C64 84 90 82 100 66C110 82 136 84 126 104Z"/><path d="M46 128V70l5-12 5 12v58ZM144 128V70l5-12 5 12v58Z"/></g><path d="M80 128v-10q6-9 12 0v10ZM94 128v-10q6-9 12 0v10ZM108 128v-10q6-9 12 0v10Z" fill="#ffd98a"/><path d="M62 150L72 128H128L138 150Z" fill="#b92f52"/><path d="M76 146l6-14h36l6 14Z" fill="none" stroke="#ffd98a" stroke-width="2"/><path d="M94 145q6-14 12 0Z" fill="#ffd98a"/><g class="a-swing" style="transform-origin:34px 40px"><path d="M34 40V66" stroke="#ffd98a" stroke-width="2"/><circle class="halo" style="transform-origin:34px 78px" cx="34" cy="78" r="19" fill="#ffd98a" opacity=".22"/><path d="M27 70h14l3 9-4 11H28l-4-11Z" fill="#ffb648"/><path d="M27 70q7-9 14 0" fill="#99550f"/></g><g class="a-swing" style="transform-origin:166px 40px;animation-delay:-1.300s"><path d="M166 40V66" stroke="#ffd98a" stroke-width="2"/><circle class="halo" style="transform-origin:166px 78px" cx="166" cy="78" r="19" fill="#ffd98a" opacity=".22"/><path d="M159 70h14l3 9-4 11h-12l-4-11Z" fill="#ffb648"/><path d="M159 70q7-9 14 0" fill="#99550f"/></g>`),
  dhikr: () => svg(`<g class="a-spin" style="transform-origin:100px 66px;animation-duration:22s">${Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; return `<circle cx="${(100 + 52 * Math.cos(a)).toFixed(1)}" cy="${(66 + 52 * Math.sin(a)).toFixed(1)}" r="7.300" fill="${i % 11 ? '#5cd0a8' : '#ffd98a'}"/>`; }).join('')}</g><g class="a-swing" style="transform-origin:100px 118px"><circle cx="100" cy="125" r="6" fill="#ffd98a"/><path d="M100 130v9M93 157l4-18h6l4 18M100 139v18" stroke="#e8657f" stroke-width="3" fill="none" stroke-linecap="round"/></g><path class="halo" style="transform-origin:100px 66px" d="M100 46l5 15 15 5-15 5-5 15-5-15-15-5 15-5Z" fill="#fff" opacity=".85"/>`),
  mushaf: () => svg(`<g class="a-rays" fill="#ffe3a0">${[-50, -25, 0, 25, 50].map(a => `<path d="M94 84L88 6h24l-6 78Z" opacity=".3" transform="rotate(${a} 100 90)"/>`).join('')}</g><path d="M46 152L122 104M154 152L78 104" stroke="#8a5a2b" stroke-width="11" stroke-linecap="round"/><path d="M100 118Q66 98 24 108V52Q66 42 100 64Q134 42 176 52V108Q134 98 100 118Z" fill="#1f6b57"/><path d="M100 111Q68 92 31 100V48Q68 40 100 60Q132 40 169 48V100Q132 92 100 111Z" fill="#fffaf0"/>${[62, 73, 84].map(y => `<path d="M42 ${y}q24-5 46 5M112 ${y + 5}q22-10 46-5" fill="none" stroke="#b59a6a" stroke-width="3" stroke-linecap="round"/>`).join('')}<path class="a-leafturn" d="M100 111Q132 92 169 100V48Q132 40 100 60Z" fill="#fff3d6"/><path d="M100 60V111" stroke="#d9c9a0" stroke-width="2"/>`)
};

/* ---------- الأقسام ---------- */
const prDone = () => PR.filter(([k]) => S.ev[`pr:${key()}:${k}`]).length;
const dueN = () => S.lessons.filter(l => l.due <= key()).length, cardN = () => S.cards.filter(c => c.due <= key()).length, taskN = () => dayTasks().filter(t => !tDone(t)).length, pagesN = () => (S.pages[key()] || []).length;
const dhN = () => DH.filter((d, i) => S.ev[`dh:${key()}:${i}`]).length;
/* id: [الاسم، اللون، الشارة، السطر اللي في البانر، كلام ميزو] */
const SECS = {
  today: {
    points: ['النقاط', '#a03a55', () => 0, null, () => 'كل حاجة بننجزها بتتحول لنقط.'],
    stats: ['الإنجاز', '#1f6b57', () => 0, null, () => 'خطوات صغيرة كل يوم بتعمل فرق كبير.'],
    rem: ['التذكيرات', '#6a4a98', () => S.rem.length, null, () => `${g('قول', 'قولي')} لي على الميعاد، وأنا أفكرك.`]
  },
  study: {
    tasks: ['المهام', '#1f6b57', () => taskN(), () => taskN() ? `باقي ${many(taskN(), 'مهمة واحدة', 'مهمتين', 'مهام').replace(/(\S+ مهمة) واحدة/, (m, x) => /\d/.test(x) ? x : m)}` : S.tasks.length ? 'كله خلص النهارده' : 'خطوات صغيرة لليوم', () => taskN() ? 'نبدأ بأصغر مهمة، والباقي هييجي وراها.' : 'مهمة صغيرة واحدة تكفي عشان نبدأ.'],
    subjects: ['المواد', '#3b5fa8', () => S.subjects.length, () => { const t = S.subjects.filter(s => s.days.includes(new Date().getDay())); return t.length ? 'النهارده: ' + t.map(s => s.t).join('، ') : 'أيام كل مادة وملاحظاتها'; }, () => `لو ${g('حددت', 'حددتي')} أيام كل مادة، هقولك كل يوم نذاكر إيه.`],
    exams: ['الامتحانات', '#a03a55', () => S.exams.filter(e => diff(e.d) >= 0).length, () => { const e = nextExam(), d = e && diff(e.d); return e ? `${e.t} ${d ? 'بعد ' + daysTxt(d) : 'النهارده'}` : 'المواعيد وتقسيم المنهج'; }, () => { const e = nextExam(); if (!e) return `${g('اكتب', 'اكتبي')} الميعاد وعدد الدروس، وأنا أقسم المنهج.`; const r = e.n - e.done, d = diff(e.d); return r > 0 ? `عشان ${e.t}: ${lessons(d ? Math.ceil(r / d) : r)} النهارده.` : `منهج ${e.t} خلص! فاضل نراجع بس.`; }],
    review: ['المراجعة', '#6a4a98', () => dueN(), () => dueN() ? `${lessons(dueN())} للمراجعة النهارده` : 'المعلومة بتثبت بالتكرار', () => dueN() ? 'المراجعة في ميعادها بتوفر مذاكرة كتير بعدين.' : 'مفيش مراجعات دلوقتي. أي درس جديد نضيفه هفكرك بيه.'],
    cards: ['الكروت', '#99550f', () => cardN(), () => cardN() ? `${many(cardN(), 'كارت', 'كارتين', 'كروت')} للمراجعة` : 'سؤال وإجابة للحفظ', () => 'نجاوب الأول من غير ما نبص، وبعدين نقلب الكارت.'],
    notes: ['النوت', '#1c7488', () => S.notes.length, () => S.notes.length ? `${ar(S.notes.length)} نوت محفوظة` : 'مساحة للأفكار والقوانين', () => 'أي فكرة تيجي وقت المذاكرة، نكتبها هنا ونكمل تركيز.']
  },
  quran: {
    pray: ['الصلاة', '#23375f', () => prDone() + ' من 5', () => prDone() === 5 ? 'الخمس صلوات كملوا، تقبل الله' : `${ar(prDone())} من 5 النهارده`, () => prDone() === 5 ? 'تقبل الله. يوم جميل!' : 'هفكرك قبل كل صلاة بعشر دقايق.'],
    dhikr: ['الأذكار', '#256355', () => dhN() + ' من ' + DH.length, () => `${ar(dhN())} من ${ar(DH.length)} كملوا النهارده`, () => 'كل ضغطة على السبحة بحبة.'],
    mushaf: ['القرآن', '#6b4a26', () => pagesN() + ' من ' + S.wardGoal, () => pagesN() >= S.wardGoal ? 'ورد النهارده كمل، تقبل الله' : `الورد: ${ar(pagesN())} من ${many(S.wardGoal, 'صفحة', 'صفحتين', 'صفحات')}`, () => pagesN() >= S.wardGoal ? 'الورد كمل، تقبل الله.' : 'صفحة بعد صفحة، والورد يخلص.']
  }
};
const CUR = { today: 'points', study: 'tasks', quran: 'pray' }, artOf = {};
const setHtml = (el, h) => { if (el && artOf[el.id] !== h) { artOf[el.id] = h; el.innerHTML = h; } };
function initSecs() {
  for (const p in SECS) $(`#${p} .tiles`).innerHTML = Object.entries(SECS[p]).map(([id, s]) => `<button data-act="sec" data-v="${p}:${id}" style="--c:${s[1]}"><span class="art" id="t-${id}"></span><b>${s[0]}</b><i id="b-${id}"></i></button>`).join('');
}
/* رحلة النهارده: خمس محطات، والبذرة واقفة عند أول محطة لسه */
function stops() {
  const k = key(), min = S.log.filter(l => l.d === k).reduce((a, l) => a + l.min, 0), goal = S.focus * 2, T = dayTasks(), dn = T.filter(tDone).length, rv = Object.keys(S.ev).filter(e => e.startsWith('rev:') && e.endsWith(k)).length, du = dueN();
  return [['focus', 'تركيز', min / goal, `${ar(min)} من ${ar(goal)} د`, 'goto', 'today:scene'], ['pray', 'الصلاة', prDone() / 5, `${ar(prDone())} من 5`, 'goto', 'quran:prSec'], ['mushaf', 'الورد', pagesN() / S.wardGoal, `${ar(pagesN())} من ${ar(S.wardGoal)} ص`, 'goto', 'quran:ward'],
    ['tasks', 'المهام', T.length ? dn / T.length : 0, T.length ? `${ar(dn)} من ${ar(T.length)}` : 'نضيف مهمة', 'goto', 'study:tasks'], ['review', 'المراجعة', du ? rv / (rv + du) : 1, du ? `باقي ${ar(du)}` : 'مفيش باقي', 'goto', 'study:due']];
}
let doneBefore = null;
function renderPath() {
  const box = $('#trail'), L = stops(), n = L.filter(s => s[2] >= 1).length;
  if (!box.firstChild) box.innerHTML = `<svg class="road" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${['r1', 'r2'].map(c => `<path class="${c}" pathLength="1" d="M900 20C830 20 770 80 700 80S570 20 500 20S370 80 300 80S170 20 100 20"/>`).join('')}</svg>` + L.map((s, i) => `<button class="stop" data-act="${s[4]}" data-v="${s[5]}" style="--i:${i}"><span class="disc"><span class="art">${ART[s[0]]()}</span><i>✓</i></span><b>${s[1]}</b><small></small></button>`).join('') + '<span class="walker"><svg viewBox="-16 -40 32 42" aria-hidden="true"><path d="M0 -26V-32" stroke="#8fb3aa" stroke-width="2"/><path d="M0 -31C-1 -36 -6 -38 -10 -36C-9 -32 -5 -30 0 -31ZM0 -31C1 -37 6 -40 11 -38C10 -33 5 -30 0 -31Z" fill="#3fa583"/><rect x="-7" y="-9" width="14" height="10" rx="4" fill="#d8405f"/><rect x="-14" y="-27" width="28" height="20" rx="9" fill="#f4faf8" stroke="#c4d9d3"/><rect x="-11" y="-24" width="22" height="14" rx="6.500" fill="#16302d"/><rect x="-6.500" y="-20" width="3.500" height="6" rx="1.700" fill="#7df0c4"/><rect x="3" y="-20" width="3.500" height="6" rx="1.700" fill="#7df0c4"/></svg></span>';
  $$('#trail .stop').forEach((b, i) => { b.style.setProperty('--p', Math.min(1, L[i][2]) * 360 + 'deg'); b.classList.toggle('ok', L[i][2] >= 1); b.querySelector('small').textContent = L[i][3]; });
  let at = L.findIndex(s => s[2] < 1); if (at < 0) at = 4;
  const w = $('#trail .walker'); w.style.setProperty('--i', at); w.classList.toggle('low', at % 2 === 1); $('#trail .r2').style.strokeDasharray = `${at / 4} 1`;
  $('#jp').textContent = n === 5 ? `الرحلة كملت! ${g('شاطر', 'شاطرة')}${nm()}!` : `${ar(n)} من 5 محطات`;
  if (doneBefore !== null && doneBefore < 5 && n === 5) { petals(120); say(`خمس محطات كملوا النهارده! ${g('شاطر', 'شاطرة')}${nm()}!`, 'happy'); } doneBefore = n;
}
function renderTiles() {
  renderPath();
  for (const p in SECS) {
    for (const id in SECS[p]) { const n = SECS[p][id][2](), b = $('#b-' + id); if (!b) return; setHtml($('#t-' + id), ART[id]()); b.textContent = arT(String(n)); b.hidden = n === 0; b.closest('button').setAttribute('aria-pressed', CUR[p] === id); }
    const id = CUR[p], s = SECS[p][id], ban = $(`#${p} .banner`); if (!ban) continue; ban.style.setProperty('--c', s[1]); setHtml($(`#ba-${p}`), ART[id]()); $(`#${p} .banner h2`).textContent = s[0]; $(`#${p} .banner p`).textContent = s[3]();
  }
}
function openSec(p, id, quiet) {
  const ch = CUR[p] !== id; CUR[p] = id; $$(`#${p} .sec`).forEach(s => s.hidden = s.dataset.sec !== id); renderTiles();
  document.body.dataset.sec = id; const b = $(`#${p} .banner`); if (ch && b) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
  if (id !== 'mushaf') $('#sheet').hidden = true; if (id === 'board') renderBoard(); if (id === 'room') renderRoom(); if (!quiet) say(SECS[p][id][4](), 'wave'); else if (p !== 'today' && S.g != null) say(SECS[p][id][4](), 'wave');
}
ACT.sec = d => { const [p, id] = d.v.split(':'); openSec(p, id); };
ACT.goto = d => {
  const [v, id] = d.v.split(':'), el = $('#' + id), s = el.closest('.sec'); if ($('#' + v).hidden) tab(v);
  if (s) { openSec(v, s.dataset.sec, true); if (v === 'today') $('#homeTiles').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); else scrollTo(0, 0); } else el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
};

/* ---------- السبحة ---------- */
let dk = 0, turn = 0;
function ring() {
  const box = $('#ring'), n = (S.dhikr[key()] || {})[dk] || 0, [t, goal] = DH[dk];
  if (!box.firstChild) box.innerHTML = `<button data-act="dhikr"><svg viewBox="-150 -150 300 300" aria-hidden="true"><g class="beads">${Array.from({ length: 33 }, (_, i) => { const a = -Math.PI / 2 + i / 33 * Math.PI * 2; return `<circle cx="${(126 * Math.cos(a)).toFixed(1)}" cy="${(126 * Math.sin(a)).toFixed(1)}" r="11"/>`; }).join('')}</g></svg><span><b></b><em></em><small></small></span></button>`;
  const b = box.firstChild; b.dataset.v = dk; const lit = n ? (n - 1) % 33 + 1 : 0; b.querySelectorAll('circle').forEach((c, i) => c.classList.toggle('on', i < lit));
  b.querySelector('b').textContent = t; b.querySelector('em').textContent = ar(n); b.querySelector('small').textContent = 'من ' + ar(goal); b.querySelector('.beads').style.transform = `rotate(${turn * -360 / 33}deg)`;
  $$('#dhikr .dh').forEach((e, i) => e.classList.toggle('cur', i === dk));
}
ACT.dhikr = d => {
  const i = +d.v, k = key(), c = S.dhikr[k] || {}, n = DH[i][1]; c[i] = (c[i] || 0) >= n ? 0 : (c[i] || 0) + 1; S.dhikr = { [k]: c }; save(); dk = i; turn++;
  const li = $(`#dhikr [data-v="${i}"]`); li.style.setProperty('--p', c[i] / n * 100 + '%'); li.lastElementChild.textContent = `${ar(c[i])} من ${ar(n)}`; ring();
  if (c[i] === n) { petals(25); if (award(`dh:${k}:${i}`, 5)) say(`${DH[i][0]}، كملت ${ar(n)}. تقبل الله.`, 'happy'); setTimeout(() => { const nx = DH.findIndex((x, j) => (c[j] || 0) < x[1]); if (dk === i && nx >= 0 && c[i] === n) { dk = nx; ring(); } }, 1100); }
};

/* ---------- تذكيرات ميزو ---------- */
const AUTO = [['pray', 'قبل كل صلاة بعشر دقايق'], ['rev', 'المراجعات والكروت، الساعة 5 العصر'], ['ward', 'ورد القرآن، الساعة 9 بالليل'], ['adh', 'أذكار الصباح، والمساء بعد العصر'], ['sunna', 'الكهف يوم الجمعة، وصيام الاتنين والخميس والأيام البيض'], ['qiyam', 'قيام الليل، الساعة 10 بالليل'], ['water', 'شرب المية كل ساعة']];
S.rem = S.rem || []; S.auto = S.auto || { pray: true, rev: true, ward: true, water: false }; S.ad = S.ad || {}; if (S.auto.sunna == null) S.auto.sunna = true; if (S.auto.adh == null) S.auto.adh = true; if (S.auto.qiyam == null) S.auto.qiyam = true;
const t12 = t => { const [h, m] = t.split(':'); return arT(`${h % 12 || 12}:${m}`) + (h < 12 ? ' AM' : ' PM'); };
FORM.rem = f => { S.rem.push({ id: fresh, t: f.t, at: f.at, daily: !!f.daily, due: f.at > now5() ? key() : addDays(key(), 1) }); say(`تمام، هفكرك ${f.at > now5() ? 'النهارده' : 'بكرة'} الساعة ${t12(f.at)}.`, 'happy'); };
function renderRem() {
  $('#rems').innerHTML = [...S.rem].sort((a, b) => a.at < b.at ? -1 : 1).map(r => `<li class="${fresh === r.id ? 'new' : ''}"><b class="at">${t12(r.at)}</b><span>${esc(r.t)}<small>${r.daily ? 'كل يوم' : r.due > key() ? 'بكرة' : 'النهارده'}</small></span><button class="quiet" data-act="del" data-v="rem" data-id="${r.id}">مسح</button></li>`).join('');
  $('#autos').innerHTML = AUTO.map(([k, t]) => `<button class="sw" role="switch" aria-checked="${!!S.auto[k]}" data-act="auto" data-v="${k}"><span>${t}</span><i></i></button>`).join('');
  const N = window.Notification; $('#notif').innerHTML = !N || N.permission === 'denied' ? '' : N.permission === 'granted' ? '<p class="hint">إشعارات الجهاز شغالة طول ما الموقع مفتوح.</p>' : '<button class="alt" data-act="notif">إشعارات الجهاز كمان</button>';
}
ACT.auto = d => { S.auto[d.v] = !S.auto[d.v]; save(); renderRem(); $(`#autos [data-v=${d.v}]`).focus(); };
ACT.notif = async () => { try { await Notification.requestPermission(); } catch { } renderRem(); };
let showing = null, lastChk = 0, water = Date.now();
function nextRem() {
  const k = key(), n = now5(), focus = S.timer.ends && S.timer.mode === 'focus', ad = id => S.ad[id] === k, mins = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
  for (const r of S.rem) {
    if (r.sn) { if (Date.now() >= r.sn) return r; continue; }
    if (r.daily && r.due < k) r.due = k;
    if (r.due < k || (r.due === k && r.at <= n)) return r;
  }
  if (S.auto.pray && S.prayers) for (const [p, name] of PR) { const d = mins(S.prayers.t[p]) - mins(n); if (d > 0 && d <= 10 && !ad('pray' + p)) return { auto: 'pray' + p, t: `صلاة ${name} بعد ${many(d, 'دقيقة', 'دقيقتين', 'دقايق')}. نجهز؟`, go: ['الصلوات', 'quran:prSec'] }; }
  if (focus) return null;
  if (S.auto.rev && n >= '17:00' && !ad('rev') && dueN() + cardN()) return { auto: 'rev', t: `عندنا ${[dueN() ? lessons(dueN()) : '', cardN() ? many(cardN(), 'كارت', 'كارتين', 'كروت') : ''].filter(Boolean).join(' و')} للمراجعة النهارده.`, go: ['يلا نراجع', dueN() ? 'study:due' : 'study:deck'] };
  if (S.auto.ward && n >= '21:00' && !ad('ward') && pagesN() < S.wardGoal) return { auto: 'ward', t: `فاضل ${many(S.wardGoal - pagesN(), 'صفحة', 'صفحتين', 'صفحات')} على ورد النهارده.`, go: ['المصحف', 'quran:ward'] };
  if (S.auto.adh && n >= '07:00' && n < '12:00' && !ad('sabah') && !S.ev[`sn:${k}:sabah`]) return { auto: 'sabah', t: 'وقت أذكار الصباح.', go: ['نبدأ', 'adh:sabah'] };
  if (S.auto.adh && S.prayers && n >= S.prayers.t.Asr && n < '21:00' && !ad('masaa') && !S.ev[`sn:${k}:masaa`]) return { auto: 'masaa', t: 'وقت أذكار المساء.', go: ['نبدأ', 'adh:masaa'] };
  const wd = new Date().getDay();
  if (S.auto.sunna && wd === 5 && n >= '10:00' && !ad('kahf') && !S.ev[`sn:${k}:kahf`]) return { auto: 'kahf', t: 'النهارده الجمعة. نقرا سورة الكهف؟', go: ['السنن', 'quran:sunan'] };
  if (S.auto.sunna && n >= '20:00' && !ad('white') && isWhite(hij(addDays(k, 1))) && !isWhite(hij(k))) return { auto: 'white', t: 'بكرة أول الأيام البيض. ننوي الصيام؟', go: ['الصيام', 'quran:fast'] };
  if (S.auto.qiyam && n >= '22:00' && !ad('qiyam') && !qyDid(k)) return { auto: 'qiyam', t: 'ركعتين قبل النوم، ونكمل السلسلة؟', go: ['قيام الليل', 'quran:qiyam'] };
  if (S.auto.sunna && (wd === 0 || wd === 3) && n >= '20:00' && !ad('siyam')) return { auto: 'siyam', t: `بكرة ${DAYS[wd + 1]}، يوم صيام لمن استطاع.` };
  if (S.auto.water && Date.now() - water > 36e5) return { auto: 'water', t: `وقت كوباية مية${nm()}!` };
  return null;
}
function remTick() {
  if (Date.now() - lastChk < 3000) return; lastChk = Date.now(); if (showing || S.g == null || asking && !$("#today").hidden || $('#rest').open) return;
  const r = nextRem(); if (!r) return; showing = r;
  if (r.auto) { S.ad = { ...Object.fromEntries(Object.entries(S.ad).filter(([, d]) => d === key())), [r.auto]: key() }; if (r.auto === 'water') { water = Date.now(); delete S.ad.water; } save(); }
  const p = $('#remPop'); p.innerHTML = `<div class="mizo" data-m="${r.auto === 'water' ? 'tea' : 'wave'}">${MIZO}</div><div class="rb"><small>${r.auto ? 'ميزو بيفكرك' : `تذكير ${t12(r.at)}`}</small><p>${esc(r.t)}</p><button data-act="remDone">${r.go ? 'تمام' : 'تم'}</button>${r.go ? `<button class="alt" data-act="remGo">${r.go[0]}</button>` : ''}${r.auto ? '' : '<button class="alt" data-act="remSnooze">بعد 10 دقايق</button>'}</div>`;
  p.hidden = false; chime();
  if (document.hidden && window.Notification && Notification.permission === 'granted') try { const N = new Notification(EN ? 'Mizo' : 'ميزو بيفكرك', { body: EN ? tr(r.t) ?? r.t : r.t }); N.onclick = () => { focus(); N.close(); }; } catch { }
}
function closeRem(sn) {
  const r = showing; showing = null; $('#remPop').hidden = true; if (!r || r.auto) return;
  const x = S.rem.find(y => y.id === r.id); if (!x) return;
  if (sn) x.sn = Date.now() + 6e5; else { delete x.sn; if (x.daily) x.due = addDays(key(), 1); else S.rem = S.rem.filter(y => y !== x); }
  save(); renderRem();
}
ACT.remDone = () => closeRem(); ACT.remSnooze = () => closeRem(true); ACT.remGo = () => { const v = showing.go[1]; closeRem(); if (v.startsWith('adh:')) { tab('quran'); ACT.openAdh({ v: v.slice(4) }); } else ACT.goto({ v }); };
