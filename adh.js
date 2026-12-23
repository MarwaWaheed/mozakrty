'use strict';
/* ---------- قراءة الأذكار بعداد ---------- */
const ADN = { sabah: ['الصباح', 'أذكار الصباح'], masaa: ['المساء', 'أذكار المساء'], nawm: ['النوم', 'أذكار النوم'] };
const ADSKY = {
  sabah: '<circle class="halo" cx="0" cy="0" r="46" fill="#ffe9a8" opacity=".5"/><g class="ad-up"><g class="a-spin">' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -34V-44" stroke="#ffc861" stroke-width="5" stroke-linecap="round" transform="rotate(${a})"/>`).join('') + '</g><circle r="25" fill="#ffc861"/></g><path d="M-70 60V26Q-34 4 0 26T70 24V60Z" fill="#3f8468"/>',
  masaa: '<g class="ad-down"><circle r="27" fill="#ffb27a"/></g><path d="M-70 60V24Q-30 8 2 26T70 20V60Z" fill="#40304f"/><path class="glint" d="M-24 38H24M-14 48H14" stroke="#ffb27a" stroke-width="4" stroke-linecap="round"/>',
  nawm: '<g class="a-swing"><path d="M8 -26A27 27 0 1 0 26 12A21 21 0 0 1 8 -26Z" fill="#fdf3cf"/></g>' + [[-46, -26], [44, -30], [48, 26], [-50, 22]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path class="glow" style="animation-delay:-${i}s" d="M0 -10Q1.500 -1.500 10 0Q1.500 1.500 0 10Q-1.500 1.500 -10 0Q-1.500 -1.500 0 -10Z" fill="#ffe39a"/></g>`).join('')
};
let adSet = 'sib', adI = 0;
const adP = () => { const k = key(); if (!S.adh || S.adh.d !== k) S.adh = { d: k, sabah: {}, masaa: {}, nawm: {} }; return S.adh; };
const adDone = (s, i) => (adP()[s][i] || 0) >= ADH[s][i].n, adLeft = s => ADH[s].findIndex((x, i) => !adDone(s, i)), adCount = s => ADH[s].filter((x, i) => adDone(s, i)).length;
function openAdh(s) {
  adSet = s; $$('#adSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s)); $('#misb').hidden = s !== 'sib'; $('#adh').hidden = s === 'sib';
  if (s !== 'sib') { adI = Math.max(0, adLeft(s)); drawAdh(); }
}
function segs() { $('#adSeg').innerHTML = [['sib', 'السبحة'], ...Object.entries(ADN).map(([k, v]) => [k, v[0]])].map(([k, n]) => `<button data-act="adSet" data-v="${k}" aria-pressed="${k === adSet}">${n}${k !== 'sib' && adLeft(k) < 0 ? ' ✓' : ''}</button>`).join(''); }
const verse = v => v.map(([t, i]) => i ? `${esc(t)} <span class="no">${ar(i)}</span>` : `<span class="bs">${esc(t)}</span>`).join(' ');
function drawAdh(dir = 0) {
  const s = adSet, L = ADH[s], x = L[adI], c = adP()[s][adI] || 0, all = adLeft(s) < 0;
  const body = x.q ? x.q.map(p => `<p class="qr">${verse(p)}</p>`).join('') : `<p class="${x.plain ? 'pl' : ''}">${esc(x.t)}</p>`;
  $('#adh').innerHTML = `<div class="adtop"><div><h2>${ADN[s][1]}</h2><small>${all ? 'كملت النهارده، تقبل الله' : `${ar(adI + 1)} من ${ar(L.length)}`}</small></div><svg viewBox="-70 -50 140 110" aria-hidden="true">${ADSKY[s]}</svg></div><div class="bar"><i style="width:${adCount(s) / L.length * 100}%"></i></div>
  <div class="adcard ${dir ? (dir > 0 ? 'fromL' : 'fromR') : ''}" data-act="adTap">${x.h ? `<small class="adh">${esc(x.h)}</small>` : ''}${body}</div>
  ${x.open ? `<div class="after" style="justify-content:center">${x.open.map(([n, t]) => `<button class="alt" data-act="openAt" data-v="${n}:1">سورة ${t}</button>`).join('')}</div>` : ''}
  <div class="adbar"><button class="alt" data-act="adGo" data-v="-1" ${adI ? '' : 'disabled'}>السابق</button><button class="adbtn ${c >= x.n ? 'full' : ''}" data-act="adTap" style="--p:${c / x.n * 360}deg" aria-label="عدّ: ${c} من ${x.n}"><span><b>${c >= x.n ? '✓' : ar(c)}</b><small>${c >= x.n ? 'تم' : 'من ' + ar(x.n)}</small></span></button><button class="alt" data-act="adGo" data-v="1" ${adI < L.length - 1 ? '' : 'disabled'}>التالي</button></div>
  <div class="split"><small class="hint">النصوص من كتاب حصن المسلم</small><button class="quiet" data-act="adReset">من الأول</button></div>`;
  document.body.dataset.adh = s;
}
let adT;
/* اللي بعده، ولو وصلنا للآخر نرجع لأول ذكر لسه */
function adNext(s) { if (adSet !== s || adLeft(s) < 0) return; let n = ADH[s].findIndex((y, i) => i > adI && !adDone(s, i)); if (n < 0) n = adLeft(s); const dir = n > adI ? 1 : -1; adI = n; drawAdh(dir); }
ACT.adSet = d => openAdh(d.v);
ACT.adGo = d => { clearTimeout(adT); const n = adI + +d.v; if (n < 0 || n >= ADH[adSet].length) return; adI = n; drawAdh(+d.v); };
ACT.adReset = () => { clearTimeout(adT); adP()[adSet] = {}; save(); adI = 0; drawAdh(); segs(); };
ACT.adTap = () => {
  const s = adSet, x = ADH[s][adI], P = adP()[s], c = P[adI] || 0; if (c >= x.n) { clearTimeout(adT); return adNext(s); }
  P[adI] = c + 1; save(); if (navigator.vibrate) navigator.vibrate(c + 1 === x.n ? 40 : 12);
  const b = $('.adbtn'); b.style.setProperty('--p', (c + 1) / x.n * 360 + 'deg'); b.setAttribute('aria-label', `عدّ: ${c + 1} من ${x.n}`); if (!calm) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }, { transform: 'scale(1)' }], 200);
  if (c + 1 < x.n) { b.querySelector('b').textContent = ar(c + 1); return; }
  b.classList.add('full'); b.querySelector('b').textContent = '✓'; b.querySelector('small').textContent = 'تم'; $('#adh .bar i').style.width = adCount(s) / ADH[s].length * 100 + '%';
  if (adLeft(s) < 0) { award(snKey(s), 5); petals(90); say(`${ADN[s][1]} كملت. تقبل الله${nm()}!`, 'happy'); segs(); renderSunan(); renderTiles(); adT = setTimeout(() => drawAdh(), 900); return; }
  adT = setTimeout(() => adNext(s), 650);
};
ACT.openAdh = d => { openSec('quran', 'dhikr', true); openAdh(d.v); scrollTo({ top: $('#adSeg').getBoundingClientRect().top + scrollY - 80, behavior: calm ? 'auto' : 'smooth' }); };
document.addEventListener('keydown', e => {
  if ($('#quran').hidden || CUR.quran !== 'dhikr' || adSet === 'sib' || /INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName) || showing) return;
  if (e.key === ' ') { e.preventDefault(); ACT.adTap(); } if (e.key === 'ArrowLeft') ACT.adGo({ v: 1 }); if (e.key === 'ArrowRight') ACT.adGo({ v: -1 });
});
segs();
