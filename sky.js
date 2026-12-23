'use strict';
/* ---------- سما النجوم ---------- */
const CONS = [
  { n: 'الدب الأكبر', f: 'النجمتين اللي في طرف المغرفة بيشاوروا على النجم القطبي، واللي بيدل على الشمال.', p: [[0, 0], [28, 8], [50, 22], [76, 34], [80, 62], [122, 70], [130, 38]], l: [[0, 1, 2, 3, 4, 5, 6, 3]] },
  { n: 'الجبار', f: 'التلات نجوم اللي في النص على خط واحد اسمهم حزام الجبار، وبيبانوا بوضوح في الشتا.', p: [[10, 0], [62, 8], [30, 52], [40, 48], [50, 44], [18, 98], [70, 92]], l: [[0, 1, 4, 3, 2, 0], [2, 5, 6, 4]] },
  { n: 'ذات الكرسي', f: 'خمس نجوم على شكل حرف W، وبتلف حوالين النجم القطبي طول السنة.', p: [[0, 10], [24, 40], [50, 22], [78, 48], [100, 8]], l: [[0, 1, 2, 3, 4]] }
];
let tadOn = false, planted = [];
function nightSky(w, Y, wide, full, rnd) {
  const R = Math.round, rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const band = rep(wide ? 210 : 100, () => { const t = rnd(), s = (rnd() + rnd() + rnd() - 1.5) * Y * .3; return `<circle cx="${R(w * (.05 + t * .95))}" cy="${R(Y * (.88 - t * .85) + s)}" r="${(.3 + rnd() * .9).toFixed(1)}" fill="${rnd() < .2 ? '#ffd9f0' : '#e6ecff'}" opacity="${(.3 + rnd() * .6).toFixed(2)}"/>`; });
  const milky = `<g opacity=".9"><ellipse cx="0" cy="0" rx="${w * .62}" ry="${Y * .26}" fill="url(#mw1)" transform="translate(${w * .54} ${Y * .44}) rotate(${-Math.atan2(Y * .85, w * .95) * 57.3})"/><ellipse cx="0" cy="0" rx="${w * .42}" ry="${Y * .12}" fill="url(#mw2)" transform="translate(${w * .56} ${Y * .42}) rotate(${-Math.atan2(Y * .85, w * .95) * 57.3})"/></g>${band}`;
  const au = (y, h, id, d) => `<path class="aurora" style="animation-delay:-${d}s" fill="url(#${id})" d="M-80 ${y + h}V${y}C${w * .15} ${y - 46} ${w * .28} ${y + 52} ${w * .45} ${y + 6}S${w * .75} ${y - 48} ${w + 80} ${y + 14}V${y + h}Z"/>`;
  const big = rep(wide ? 11 : 6, () => { const x = R(rnd() * w), y = R(rnd() * Y * .6), s = .5 + rnd() * .7; return `<g transform="translate(${x} ${y}) scale(${s.toFixed(2)})"><path class="glow" style="animation-delay:-${(rnd() * 6).toFixed(1)}s" d="M0 -12Q1.500 -1.500 12 0Q1.500 1.500 0 12Q-1.500 1.500 -12 0Q-1.500 -1.500 0 -12Z" fill="${['#fff', '#ffe9b8', '#bcd4ff'][R(rnd() * 2)]}"/></g>`; });
  const at = wide && tadOn ? [[.02, .1, 1.1], [.9, .08, 1.05], [.03, .5, 1]] : wide ? [[.08, .24, 1.2], [.67, .27, 1], [.3, .13, .95]] : [[.05, .3, .75], [.76, .52, .7]];
  const cons = at.map(([x, y, s], i) => { const C = CONS[i]; return `<g class="cons" data-act="cons" data-v="${i}" transform="translate(${R(w * x)} ${R(Y * y)}) scale(${s})"><rect x="-16" y="-18" width="166" height="136" fill="transparent"/>${C.l.map(L => `<path class="cl" pathLength="1" d="M${L.map(k => C.p[k].join(' ')).join('L')}"/>`).join('')}${C.p.map(([a, b], k) => `<circle class="star" style="animation-delay:-${k * .6}s" cx="${a}" cy="${b}" r="${2.4 + k % 3 * .5}" fill="#fff"/>`).join('')}<text x="${Math.max(...C.p.map(p => p[0])) / 2}" y="${Math.max(...C.p.map(p => p[1])) + 24}" text-anchor="middle">${C.n}</text></g>`; }).join('');
  const shots = rep(4, i => `<g transform="translate(${w * [.8, .45, .95, .6][i]} ${Y * [.08, .05, .3, .2][i]}) rotate(${[152, 158, 148, 155][i]})"><path class="shoot" style="animation-delay:${2 + i * 3.2}s" d="M0 0H130" stroke="url(#tail)" stroke-width="2.400" stroke-linecap="round"/></g>`);
  return `<defs><radialGradient id="mw1"><stop stop-color="#8f8ad8" stop-opacity=".42"/><stop offset=".5" stop-color="#5a64b8" stop-opacity=".17"/><stop offset="1" stop-color="#5a64b8" stop-opacity="0"/></radialGradient><radialGradient id="mw2"><stop stop-color="#f3c6e6" stop-opacity=".38"/><stop offset="1" stop-color="#c78fd6" stop-opacity="0"/></radialGradient><linearGradient id="au1" x2="0" y2="1"><stop stop-color="#59f0b8" stop-opacity="0"/><stop offset=".3" stop-color="#59f0b8" stop-opacity=".3"/><stop offset="1" stop-color="#3aa9c9" stop-opacity="0"/></linearGradient><linearGradient id="au2" x2="0" y2="1"><stop stop-color="#b58cff" stop-opacity="0"/><stop offset=".3" stop-color="#b58cff" stop-opacity=".26"/><stop offset="1" stop-color="#5b7bff" stop-opacity="0"/></linearGradient></defs>
  <g class="px" style="--k:2">${milky}</g>${au(Y * .5, Y * .42, 'au2', 9)}${au(Y * .6, Y * .36, 'au1', 0)}<g class="px" style="--k:5">${big}${cons}</g>${shots}<g id="planted">${planted.map(plantSvg).join('')}</g>`;
}
const plantSvg = ([x, y, s, c]) => `<g transform="translate(${(x * 100).toFixed(2)} ${(y * 100).toFixed(2)}) scale(${s})"><path class="pop glow" d="M0 -14Q1.500 -1.500 14 0Q1.500 1.500 0 14Q-1.500 1.500 -14 0Q-1.500 -1.500 0 -14Z" fill="${c}"/></g>`;
const starOrb = '<g class="a-spin" style="animation-duration:40s"><path d="M0 -34Q3 -3 34 0Q3 3 0 34Q-3 3 -34 0Q-3 -3 0 -34Z" fill="#fff6d6"/><path d="M0 -20Q2 -2 20 0Q2 2 0 20Q-2 2 -20 0Q-2 -2 0 -20Z" fill="#ffe39a" transform="rotate(45)"/></g><circle r="7" fill="#fff"/>';
ACT.cons = d => { const c = CONS[+d.v]; if (tadOn) { $('#tadHint').textContent = `${c.n}: ${c.f}`; } else say(`${c.n}: ${c.f}`, 'wave'); };
/* ضغطة على مكان فاضي في السما بتزرع نجمة */
$('#sky').addEventListener('click', e => {
  const g0 = $('#planted'); if (!g0 || e.target.closest('.cons')) return;
  const r = $('#sky').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y > r.height * .7) return;
  planted.push([x / 100, y / 100, .7 + Math.random() * .7, ['#fff', '#ffe39a', '#ffc4dc', '#bcd4ff'][Math.random() * 4 | 0]]); if (planted.length > 60) planted.shift();
  g0.innerHTML = planted.slice(0, -1).map(p => plantSvg(p).replace('pop ', '')).join('') + plantSvg(planted.at(-1));
});

/* ---------- وضع التأمل ---------- */
/* مواضع آيات عن السما والكون؛ النص بييجي من مصدر المصحف نفسه */
const SKY_AYAT = [[3, 190, 191], [67, 3, 4], [37, 6, 6], [50, 6, 6], [21, 33, 33], [36, 38, 40], [41, 53, 53]];
let tadI = 0, tadT, tadSeq = 0;
async function tadNext() {
  const my = ++tadSeq, [s, a, b] = SKY_AYAT[tadI++ % SKY_AYAT.length], box = $('#tadA'); clearTimeout(tadT); let html = '<p>سبحان الله وبحمده</p>';
  try { const [q, L] = await Promise.all([loadSurah(s), loadList()]); html = `<p>${q.a.slice(a - 1, b).map(x => `${esc(x.t)} <span class="no">${ar(x.i)}</span>`).join(' ')}</p><small>${esc(L[s - 1].name)}</small>`; } catch { }
  if (my !== tadSeq || !tadOn) return; box.classList.remove('in'); setTimeout(() => { if (my !== tadSeq) return; box.innerHTML = html; box.classList.add('in'); }, 700);
  tadT = setTimeout(tadNext, 32000);
}
function tad(on) {
  tadOn = on; document.body.classList.toggle('tad', on); scrollTo(0, 0); $('#tad').hidden = !on;
  if (on) { $('#scene').classList.remove('photo'); $('#tadHint').textContent = 'لمسة على السما بتزرع نجمة، ولمسة على مجموعة نجوم بتقول اسمها'; $('#tadA').innerHTML = ''; drawScene(); tadNext(); }
  else { clearTimeout(tadT); tadSeq++; applyBg(); }
}
ACT.tad = () => tad(true); ACT.tadOff = () => tad(false); ACT.tadNext = tadNext;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && tadOn) tad(false); });

/* ---------- السنن اليومية ---------- */
const SUNAN = [
  ['السنن الرواتب', '١٢ ركعة في اليوم', [['f', 'ركعتين قبل الفجر'], ['z1', '٤ ركعات قبل الظهر'], ['z2', 'ركعتين بعد الظهر'], ['m', 'ركعتين بعد المغرب'], ['i', 'ركعتين بعد العشاء']]],
  ['صلوات تانية', 'وقت الضحى وبالليل', [['duha', 'صلاة الضحى'], ['qiyam', 'قيام الليل'], ['witr', 'الوتر']]],
  ['كل يوم', 'خفيفة وأثرها كبير', [['sabah', 'أذكار الصباح', 'adh'], ['masaa', 'أذكار المساء', 'adh'], ['kursi', 'آية الكرسي بعد الصلوات', [2, 255]], ['siwak', 'السواك'], ['duaa', 'دعاء من القلب'], ['sadaqa', 'صدقة، ولو بابتسامة'], ['mulk', 'سورة الملك قبل النوم', [67, 1]], ['nawm', 'أذكار النوم', 'adh']]]
];
function sunan() {
  const d = new Date().getDay(), L = [...SUNAN];
  if (d === 5) L.unshift(['سنن الجمعة', 'النهارده الجمعة', [['kahf', 'سورة الكهف', [18, 1]], ['ghusl', 'الغُسل والطيب'], ['salah', 'كثرة الصلاة على النبي ﷺ'], ['saa', 'الدعاء آخر ساعة بعد العصر']]]);
  if (d === 1 || d === 4) L.unshift([`صيام ${DAYS[d]}`, 'لمن استطاع', [['siyam', 'صيام النهارده']]]);
  if ((S.sunan || []).length) L.push(['اللي ضفناه', 'خاص بينا', S.sunan.map(x => [x.id, x.t, null, true])]);
  return L;
}
const snKey = id => `sn:${key()}:${id}`, snAll = () => sunan().flatMap(g0 => g0[2]), snN = () => snAll().filter(x => S.ev[snKey(x[0])]).length;
function renderSunan() {
  $('#sunan').innerHTML = sunan().map(([t, h, L]) => `<div class="sg"><div class="split"><h2>${t}</h2><span class="hint">${h}</span></div>${L.map(([id, n, open, own]) => { const ok = !!S.ev[snKey(id)]; return `<div class="sn ${ok ? 'done' : ''}"><button class="chk" data-act="sn" data-v="${id}" aria-pressed="${ok}" aria-label="تم: ${esc(n)}">${CHK}</button><span>${esc(n)}</span>${open ? `<button class="alt" data-act="${open === 'adh' ? 'openAdh' : 'openAt'}" data-v="${open === 'adh' ? id : open.join(':')}">قراءة</button>` : ''}${own ? `<button class="quiet" data-act="del" data-v="sunan" data-id="${id}">مسح</button>` : ''}</div>`; }).join('')}</div>`).join('');
}
ACT.sn = (d, el) => {
  const k = snKey(d.v), on = !S.ev[k]; if (on) award(k, 5); else unaward(k);
  el.closest('.sn').classList.toggle('done', on); el.setAttribute('aria-pressed', on); renderTiles(); if (!on) return;
  const n = snN(), all = snAll().length, r = ['f', 'z1', 'z2', 'm', 'i']; if (n === all) petals(90);
  say(n === all ? `كل سنن النهارده! ما شاء الله${nm()}.` : r.includes(d.v) && r.every(x => S.ev[snKey(x)]) ? 'السنن الرواتب كملت، ١٢ ركعة. تقبل الله!' : 'تقبل الله. القليل الدايم أحسن من الكتير المنقطع.', 'happy');
};
ACT.openAt = async d => { const [s, a] = d.v.split(':').map(Number); openSec('quran', 'mushaf', true); if (!LIST.length) await initQuran(); await openSurah(s, a > 1 ? a : 0); if (a === 1) toReader(); };
FORM.sunna = f => { (S.sunan = S.sunan || []).push({ id: fresh, t: f.t }); };
ART.sunan = () => svg(`<g class="a-swing" style="transform-origin:100px 6px"><path d="M100 6V28" stroke="#ffd98a" stroke-width="4"/><circle class="halo" style="transform-origin:100px 86px" cx="100" cy="86" r="58" fill="#ffd98a" opacity=".25"/><path d="M78 44Q100 14 122 44Z" fill="#d8405f"/><path d="M72 44H128L138 86L122 126H78L62 86Z" fill="#ffc861"/><path d="M84 50L78 86L88 120M116 50L122 86L112 120M62 86H138" fill="none" stroke="#b92f52" stroke-width="5"/><path class="glow" style="transform-origin:100px 88px" d="M100 64Q116 84 108 98Q100 108 92 98Q84 84 100 64Z" fill="#fff"/><path d="M74 126H126L132 140H68Z" fill="#d8405f"/></g>${[[30, 40], [168, 34], [24, 104], [176, 100], [46, 142]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="glow" style="animation-delay:-${i * .8}s" d="M0 -11Q1.500 -1.500 11 0Q1.500 1.500 0 11Q-1.500 1.500 -11 0Q-1.500 -1.500 0 -11Z" fill="#ffd98a"/></g>`).join('')}`);
{
  const { pray, dhikr, mushaf } = SECS.quran;
  SECS.quran = { pray, sunan: ['السنن', '#4b3b86', () => `${snN()} من ${snAll().length}`, () => `${ar(snN())} من ${ar(snAll().length)} النهارده`, () => 'مش لازم كله. نختار حاجة واحدة ونداوم عليها.'], dhikr, mushaf };
  dhikr[4] = () => { const h = new Date().getHours(); return h >= 4 && h < 12 ? 'وقت أذكار الصباح. نبدأ؟' : h >= 15 && h < 21 ? 'وقت أذكار المساء. نبدأ؟' : h >= 21 || h < 4 ? 'قبل النوم، أذكار النوم مستنيانا.' : 'كل ضغطة على السبحة بحبة.'; };
}
